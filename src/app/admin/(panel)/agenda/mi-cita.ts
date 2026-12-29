"use server";

import { revalidatePath } from "next/cache";
import { requireUserForAction } from "@/lib/auth";
import { hayConflicto } from "@/lib/agenda";
import { prisma } from "@/lib/db";
import { moverStock } from "@/lib/stock";
import { str, type ActionState } from "@/lib/actions";
import { serviciosDisponibles } from "./serviciosDisponibles";

export async function actualizarMiCita(_prev: ActionState, form: FormData): Promise<ActionState> {
  const user = await requireUserForAction(role => role === "STAFF");
  const member = user.member;
  const branchId = member?.branchId;
  const accion = str(form, "accion");
  const id = str(form, "cita");
  const opcion = str(form, "opcion");
  const denegado = { error: "No puedes hacer ese cambio en esta cita." };
  if (!member || !branchId || !id || !opcion) return denegado;

  try {
    const resultado = await prisma.$transaction(async tx => {
      const cita = await tx.appointment.findFirst({
        where: { id, branchId, staffId: member.id, status: { in: ["PENDIENTE", "CONFIRMADA"] } },
        include: { items: { select: { durationMin: true } } },
      });
      if (!cita) return denegado;
      if (cita.updatedAt.toISOString() !== str(form, "version")) {
        return { error: "La cita cambió. Actualiza la página antes de continuar." };
      }
      if (accion === "producto" && member.canAddProducts) {
        const quantity = Number(str(form, "cantidad"));
        const producto = await tx.product.findFirst({ where: { id: opcion, active: true, isDemo: false } });
        const stock = await tx.productStock.findUnique({
          where: { productId_branchId: { productId: opcion, branchId } },
        });
        if (!producto || !Number.isInteger(quantity) || quantity < 1 || quantity > (stock?.stock ?? 0)) {
          return { error: "Revisa la cantidad y las existencias del producto." };
        }
        await tx.appointment.update({ where: { id }, data: { updatedAt: new Date() } });
        await tx.appointmentItem.create({ data: {
          appointmentId: id, staffId: member.id, kind: "PRODUCT", productId: opcion,
          name: producto.name, unitPrice: producto.price, quantity,
        } });
        await moverStock({
          productId: opcion, branchId, delta: -quantity, cause: "Venta",
          comment: `Cita ${cita.code}`, staffId: user.id,
        }, tx);
        return { ok: true, message: "Producto añadido." };
      }

      const reemplazar = accion === "reemplazar" && member.canReplaceService;
      if (!reemplazar && !(accion === "servicio" && member.canAddServices)) return denegado;
      const servicio = await tx.service.findFirst({
        where: { id: opcion, ...serviciosDisponibles(branchId, member.id) },
      });
      if (!servicio || (reemplazar && opcion === cita.serviceId)) return denegado;
      const extras = cita.items.reduce((total, item) => total + (item.durationMin ?? 0), 0);
      const inicio = reemplazar ? cita.startsAt : cita.endsAt;
      const endsAt = new Date(inicio.getTime() + (servicio.durationMin + (reemplazar ? extras : 0)) * 60000);
      if (endsAt > cita.endsAt && await hayConflicto(branchId, member.id, cita.endsAt, endsAt, id, tx)) {
        return { error: "La nueva duración se cruza con otra cita o un bloqueo." };
      }
      await tx.appointment.update({
        where: { id },
        data: reemplazar
          ? { endsAt, serviceId: opcion, priceOverride: null, promotionId: null, discount: 0 }
          : { endsAt, items: { create: {
              kind: "SERVICE", staffId: member.id, serviceId: opcion, name: servicio.name,
              durationMin: servicio.durationMin, unitPrice: servicio.price,
            } } },
      });
      return { ok: true, message: reemplazar ? "Servicio reemplazado." : "Servicio añadido." };
    }, { isolationLevel: "Serializable" });
    if ("ok" in resultado) revalidatePath("/admin/agenda");
    return resultado;
  } catch {
    return { error: "No se pudo guardar. Actualiza la agenda y vuelve a intentarlo." };
  }
}
