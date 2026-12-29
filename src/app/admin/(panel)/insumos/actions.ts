"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireUserForAction } from "@/lib/auth";
import { str, type ActionState } from "@/lib/actions";

const ruta = "/admin/insumos";

export async function ingresar(_: ActionState, form: FormData): Promise<ActionState> {
  await requireUserForAction(role => role === "ADMIN");
  const name = str(form, "nombre").replace(/\s+/g, " ");
  const normalizedName = name.toLowerCase();
  const stock = Number(str(form, "cantidad"));
  if (!name || name.length > 120 || !Number.isInteger(stock) || stock < 1 || stock > 100000) {
    return { error: "Indica el nombre y la cantidad de unidades recibidas." };
  }
  await prisma.supply.upsert({
    where: { normalizedName },
    create: { name, normalizedName, stock },
    update: { stock: { increment: stock } },
  });
  revalidatePath(ruta);
  return { message: "Entrada registrada." };
}

export async function asignar(_: ActionState, form: FormData): Promise<ActionState> {
  await requireUserForAction(role => role === "ADMIN");
  const supplyId = str(form, "insumo");
  const staffId = str(form, "profesional");
  const resultado = await prisma.$transaction(async tx => {
    const staff = await tx.teamMember.findFirst({
      where: { id: staffId, active: true, branchId: { not: null }, user: { active: true, role: "STAFF" } },
      include: { user: { select: { branches: { select: { id: true } } } } },
    });
    if (!staff?.user?.branches.some(b => b.id === staff.branchId)) return { error: "Revisa el acceso de la profesional." };
    const baja = await tx.supply.updateMany({
      where: { id: supplyId, stock: { gt: 0 } }, data: { stock: { decrement: 1 } },
    });
    if (!baja.count) return { error: "Sin unidades disponibles." };
    await tx.supplyAssignment.create({ data: { staffId, supplyId } });
    return { message: "Unidad entregada." };
  });
  revalidatePath(ruta);
  return resultado;
}

export async function agotar(_: ActionState, form: FormData): Promise<ActionState> {
  const user = await requireUserForAction(role => role === "STAFF");
  const cantidad = str(form, "servicios");
  const serviceCount = Number(cantidad);
  if (!user.member || !cantidad || !Number.isInteger(serviceCount) || serviceCount < 0 || serviceCount > 100000) {
    return { error: "Indica cuántos servicios realizaste con esta unidad." };
  }
  const cambio = await prisma.supplyAssignment.updateMany({
    where: { id: str(form, "entrega"), staffId: user.member.id, exhaustedAt: null },
    data: { serviceCount, exhaustedAt: new Date() },
  });
  revalidatePath(ruta);
  return cambio.count ? { message: "Agotamiento registrado." } : { error: "La entrega ya no está disponible." };
}
