import Link from "next/link";

import { EmptyState, PageHeader } from "@/components/admin/ui";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { sedeEfectiva, sedesPermitidas } from "@/lib/branchAccess";
import { ESTADOS_ACTIVOS } from "@/lib/agenda";
import { ClientesTable, type ClienteFila } from "./ClientesTable";

export const dynamic = "force-dynamic";
export const metadata = { title: "Clientes" };

/**
 * `Client` es el directorio real (importado del histórico de AgendaPro y
 * alimentado hacia adelante por `vincularCliente()` cada vez que se guarda
 * una cita o una venta — ver src/lib/clients.ts). Un cliente aparece acá si
 * tiene al menos una cita, venta o venta histórica en una sede permitida.
 */
export default async function ClientesPage({
  searchParams,
}: {
  searchParams: Promise<{ sede?: string }>;
}) {
  const sp = await searchParams;
  const user = await requireUser();
  const todasLasSedes = await prisma.branch.findMany({
    where: { active: true },
    orderBy: { order: "asc" },
    select: { id: true, city: true },
  });
  const sedes = sedesPermitidas(user, todasLasSedes);
  const sedeId = sedeEfectiva(sedes, sp.sede);
  // Sin una sede elegida, se mira cualquiera de las permitidas.
  const branchIds = sedeId ? [sedeId] : sedes.map((s) => s.id);

  const clientes = await prisma.client.findMany({
    where: {
      OR: [
        { appointments: { some: { branchId: { in: branchIds } } } },
        { sales: { some: { branchId: { in: branchIds } } } },
      ],
    },
    select: {
      id: true,
      name: true,
      phone: true,
      email: true,
      appointments: {
        where: { branchId: { in: branchIds } },
        select: {
          startsAt: true,
          status: true,
          priceOverride: true,
          service: { select: { price: true } },
          sale: { select: { id: true } },
          items: { select: { unitPrice: true, quantity: true } },
        },
      },
      sales: {
        where: { branchId: { in: branchIds } },
        select: {
          createdAt: true,
          appointmentId: true,
          items: { select: { unitPrice: true, quantity: true, discount: true } },
        },
      },
    },
  });

  const filas: ClienteFila[] = clientes.map((c) => {
    const fechas = [
      ...c.appointments.map((a) => a.startsAt),
      ...c.sales.map((s) => s.createdAt),
    ];
    // Las citas finalizadas con "Finalizar cita" ya viven en `sales`: solo se
    // suman acá las atendidas sin venta vinculada para no contarlas dos veces.
    const gastoCitasSinVenta = c.appointments
      .filter((a) => a.status === "ATENDIDA" && !a.sale)
      .reduce(
        (acc, a) =>
          acc +
          (a.priceOverride ?? a.service.price) +
          a.items.reduce((s, i) => s + i.unitPrice * i.quantity, 0),
        0,
      );
    const gastoVentas = c.sales.reduce(
      (acc, s) => acc + s.items.reduce((a, i) => a + i.unitPrice * i.quantity - i.discount, 0),
      0,
    );

    return {
      id: c.id,
      phone: c.phone,
      name: c.name,
      email: c.email,
      // Cuenta cada cita + ventas de mostrador (las ventas creadas al finalizar una cita no se duplican).
      totalVisitas: c.appointments.length + c.sales.filter((s) => !s.appointmentId).length,
      visitasActivas: c.appointments.filter((a) => ESTADOS_ACTIVOS.includes(a.status)).length,
      gastoTotal: gastoCitasSinVenta + gastoVentas,
      ultimaVisita:
        fechas.length > 0 ? new Date(Math.max(...fechas.map((f) => f.getTime()))).toISOString() : null,
      primeraVisita:
        fechas.length > 0 ? new Date(Math.min(...fechas.map((f) => f.getTime()))).toISOString() : null,
    };
  });

  const enlace = (extra: Record<string, string | undefined>) => {
    const p = new URLSearchParams();
    const base = { sede: sedeId, ...extra };
    for (const [k, v] of Object.entries(base)) if (v) p.set(k, v);
    return `/admin/clientes?${p.toString()}`;
  };

  return (
    <>
      <PageHeader
        title="Clientes"
        description="El directorio real — cada quien aparece con sus citas, ventas y compras del histórico."
      />

      {sedes.length > 1 && (
        <div className="admin-chips mb-6">
          <Link
            href={enlace({ sede: undefined })}
            aria-current={!sedeId ? "page" : undefined}
            className="admin-chip"
          >
            Todos
          </Link>
          {sedes.map((s) => (
            <Link
              key={s.id}
              href={enlace({ sede: s.id })}
              aria-current={sedeId === s.id ? "page" : undefined}
              className="admin-chip"
            >
              {s.city}
            </Link>
          ))}
        </div>
      )}

      {filas.length === 0 ? (
        <EmptyState
          title="Todavía no hay clientes"
          description="Aparecen acá apenas se registre la primera reserva o venta."
        />
      ) : (
        <ClientesTable clientes={filas} />
      )}
    </>
  );
}
