"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

import { prisma } from "@/lib/db";
import type { Prisma } from "@prisma/client";
import { hashPassword, requireUserForAction } from "@/lib/auth";
import { canManageContent } from "@/lib/constants";
import {
  bool,
  int,
  optionalStr,
  runAction,
  str,
  zodToState,
  type ActionState,
} from "@/lib/actions";

const schema = z.object({
  name: z.string().min(2, "El nombre es obligatorio."),
  role: z.string().min(2, "El cargo es obligatorio."),
  specialty: z.string().min(2, "La especialidad es obligatoria."),
});

function readForm(formData: FormData) {
  return {
    name: str(formData, "name"),
    role: str(formData, "role"),
    specialty: str(formData, "specialty"),
    bio: optionalStr(formData, "bio"),
    imageUrl: optionalStr(formData, "imageUrl"),
    instagram: optionalStr(formData, "instagram"),
    branchId: optionalStr(formData, "branchId"),
    order: int(formData, "order"),
    active: bool(formData, "active"),
  };
}

/** Las 7 filas de horario semanal, tal como las manda TeamForm. */
function readSchedule(formData: FormData) {
  return Array.from({ length: 7 }, (_, weekday) => ({
    weekday,
    opensAt: str(formData, `weekday-${weekday}-opensAt`) || "09:00",
    closesAt: str(formData, `weekday-${weekday}-closesAt`) || "18:00",
    closed: bool(formData, `weekday-${weekday}-closed`),
  }));
}

/** Guarda horario y servicios de un profesional ya creado. */
async function guardarHorarioYServicios(tx: Prisma.TransactionClient, staffId: string, formData: FormData) {
  const horario = readSchedule(formData);
  await Promise.all(
    horario.map((h) =>
      tx.staffSchedule.upsert({
        where: { staffId_weekday: { staffId, weekday: h.weekday } },
        update: { opensAt: h.opensAt, closesAt: h.closesAt, closed: h.closed },
        create: { staffId, ...h },
      }),
    ),
  );

  const serviceIds = formData.getAll("serviceIds").filter((v): v is string => typeof v === "string");
  await tx.staffService.deleteMany({ where: { staffId } });
  if (serviceIds.length > 0) {
    await tx.staffService.createMany({
      data: serviceIds.map((serviceId) => ({ staffId, serviceId })),
      skipDuplicates: true,
    });
  }
}

function revalidateSite() {
  revalidatePath("/");
  revalidatePath("/admin/equipo");
  revalidatePath("/admin/agenda");
}

async function guardarIntegrante(formData: FormData, id?: string): Promise<ActionState> {
  const actor = await requireUserForAction(canManageContent);
  const data = readForm(formData);
  const parsed = schema.safeParse(data);
  if (!parsed.success) return zodToState(parsed.error);

  const gestionar = actor.role === "ADMIN" && formData.has("userId");
  const cuenta = gestionar ? optionalStr(formData, "userId") : null;
  if (cuenta && !data.branchId) return { error: "Selecciona el local de la cuenta." };

  const email = str(formData, "email").toLowerCase();
  const password = str(formData, "password");
  if (cuenta === "nueva" && (!z.string().email().safeParse(email).success || password.length < 8)) {
    return { error: "Escribe un correo válido y una contraseña de al menos 8 caracteres." };
  }
  const passwordHash = cuenta === "nueva" ? await hashPassword(password) : null;

  await prisma.$transaction(async tx => {
    const anterior = id ? await tx.teamMember.findUniqueOrThrow({ where: { id } }) : null;
    if (actor.role !== "ADMIN" && anterior?.userId &&
        (data.branchId !== anterior.branchId || data.active !== anterior.active)) {
      throw new Error("Solo administración puede cambiar el local o estado de una ficha vinculada.");
    }
    let userId = cuenta;
    if (passwordHash) {
      if (await tx.user.findUnique({ where: { email } })) throw new Error("Ese correo ya tiene cuenta. Vincúlala desde la lista.");
      const creada = await tx.user.create({
        data: { email, passwordHash, name: data.name, role: "STAFF", branches: { connect: { id: data.branchId! } } },
      });
      userId = creada.id;
    } else if (cuenta) {
      const usuario = await tx.user.findUnique({ where: { id: cuenta }, include: { member: true } });
      if (!usuario || (usuario.member && usuario.member.id !== id)) throw new Error("Cuenta no disponible.");
      if (usuario.role !== "STAFF") {
        if (anterior?.userId !== cuenta) throw new Error("Elige una cuenta del equipo.");
      } else {
        await tx.user.update({ where: { id: cuenta }, data: { branches: { set: [{ id: data.branchId! }] } } });
      }
    }
    const acceso = gestionar ? {
      userId,
      canViewCommissions: !userId || bool(formData, "canViewCommissions"),
      canAddProducts: !userId || bool(formData, "canAddProducts"),
      canAddServices: !userId || bool(formData, "canAddServices"),
      canReplaceService: !userId || bool(formData, "canReplaceService"),
    } : {};
    const ficha = { ...data, ...acceso };
    const member = id
      ? await tx.teamMember.update({ where: { id }, data: ficha })
      : await tx.teamMember.create({ data: ficha });
    await guardarHorarioYServicios(tx, member.id, formData);
  });
  revalidateSite();
  if (id && cuenta === "nueva") redirect(`/admin/equipo/${id}?ok=actualizado`);
  if (!id) redirect("/admin/equipo?ok=creado");
  return { ok: true, message: "Integrante actualizado." };
}

export async function createTeamMember(_prev: ActionState, formData: FormData) {
  return runAction(() => guardarIntegrante(formData));
}

export async function updateTeamMember(id: string, _prev: ActionState, formData: FormData) {
  return runAction(() => guardarIntegrante(formData, id));
}

export async function deleteTeamMember(formData: FormData) {
  const actor = await requireUserForAction(canManageContent);

  const id = str(formData, "id");
  if (!id) return;

  await prisma.teamMember.delete({ where: { id, AND: actor.role === "ADMIN" ? undefined : { userId: null } } });
  revalidateSite();
  redirect("/admin/equipo?ok=eliminado");
}
