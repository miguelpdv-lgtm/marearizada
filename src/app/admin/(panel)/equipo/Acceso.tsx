import type { TeamMember } from "@prisma/client";
import { prisma } from "@/lib/db";
import { OpcionesAcceso } from "./OpcionesAcceso";

export async function Acceso({ member }: { member?: TeamMember }) {
  const cuentas = await prisma.user.findMany({
    where: { OR: [{ role: "STAFF", member: null }, { id: member?.userId ?? "" }] },
    select: { id: true, email: true, role: true, active: true },
    orderBy: { email: "asc" },
  });
  return <OpcionesAcceso member={member} cuentas={cuentas} />;
}
