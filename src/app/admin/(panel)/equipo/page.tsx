import { requireUser } from "@/lib/auth";
import { Cuentas } from "./Cuentas";
import Link from "next/link";

import {
  ActiveBadge,
  EmptyState,
  PageHeader,
  Table,
  Td,
  Th,
  Thumb,
} from "@/components/admin/ui";
import { prisma } from "@/lib/db";

export const metadata = { title: "Equipo" };

export default async function TeamAdminPage() {
  const user = await requireUser();
  const team = await prisma.teamMember.findMany({
    orderBy: { order: "asc" },
    include: {
      branch: { select: { city: true } },
      user: user.role === "ADMIN" && { select: { id: true, email: true, active: true } },
    },
  });

  return (
    <>
      <PageHeader
        title="Equipo"
        description="Gestiona perfiles, horarios, servicios y accesos al panel."
        action={{ label: "Nuevo integrante", href: "/admin/equipo/nuevo" }}
      />

      {team.length === 0 ? (
        <EmptyState
          title="Todavía no hay integrantes"
          action={{ label: "Nuevo integrante", href: "/admin/equipo/nuevo" }}
        />
      ) : (
        <Table>
          <thead>
            <tr>
              <Th>Integrante</Th>
              <Th>Especialidad</Th>
              <Th>Local</Th>
              <Th>Estado</Th>
              {user.role === "ADMIN" && <Th>Cuenta del panel</Th>}
              <Th className="text-right">Acciones</Th>
            </tr>
          </thead>
          <tbody>
            {team.map((member) => (
              <tr key={member.id} className="transition-colors hover:bg-[#effbfb]">
                <Td>
                  <div className="flex items-center gap-3">
                    <Thumb src={member.imageUrl} alt={member.name} fallback="👤" />
                    <div className="min-w-0 max-w-sm">
                      <p className="truncate text-sm text-ink">{member.name}</p>
                      <p className="truncate text-xs font-normal text-muted">
                        {member.role}
                      </p>
                    </div>
                  </div>
                </Td>
                <Td className="text-sm font-normal text-muted">
                  {member.specialty}
                </Td>
                <Td className="text-sm font-normal text-muted">
                  {member.branch?.city ?? "—"}
                </Td>
                <Td>
                  <ActiveBadge active={member.active} />
                </Td>
                {user.role === "ADMIN" && <Td>
                  {member.user ? (
                    <Link className="underline" href={`/admin/usuarios/${member.user.id}`}>
                      {member.user.email}{!member.user.active && " (inactiva)"}
                    </Link>
                  ) : "Sin cuenta"}
                </Td>}
                <Td className="text-right">
                  <Link
                    href={`/admin/equipo/${member.id}`}
                    className="text-[10px] tracking-[0.14em] text-ink uppercase transition-colors hover:text-marea"
                  >
                    Editar
                  </Link>
                </Td>
              </tr>
            ))}
          </tbody>
        </Table>
      )}
      {user.role === "ADMIN" && <div className="mt-10"><Cuentas /></div>}
    </>
  );
}
