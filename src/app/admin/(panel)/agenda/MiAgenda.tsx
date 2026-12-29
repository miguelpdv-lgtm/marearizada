import Link from "next/link";
import { Badge, EmptyState, PageHeader } from "@/components/admin/ui";
import type { SessionUser } from "@/lib/auth";
import { aUtc, horaBogota, hoyBogota, sumarDias } from "@/lib/agenda";
import { prisma } from "@/lib/db";
import { formatCOP } from "@/lib/format";
import { ETIQUETA, TONO } from "./estado";
import { serviciosDisponibles } from "./serviciosDisponibles";
import { CambioCita } from "./CambioCita";

export async function MiAgenda({ member, desde }: { member: SessionUser["member"]; desde?: string }) {
  if (!member?.branchId) {
    return <EmptyState title="Pide a administración que vincule tu cuenta a una ficha activa y a su local." />;
  }
  const branchId = member.branchId;
  const fecha = desde && /^\d{4}-\d{2}-\d{2}$/.test(desde) ? desde : hoyBogota();
  const siguiente = sumarDias(fecha, 1);
  const [citas, servicios, productos] = await Promise.all([
    prisma.appointment.findMany({
      where: {
        branchId, staffId: member.id,
        startsAt: { gte: aUtc(fecha, "00:00"), lt: aUtc(siguiente, "00:00") },
      },
      orderBy: { startsAt: "asc" },
      include: { service: true, items: { orderBy: { createdAt: "asc" } } },
    }),
    member.canReplaceService || member.canAddServices ? prisma.service.findMany({
      where: serviciosDisponibles(branchId, member.id),
      select: { id: true, name: true, price: true, durationMin: true },
      orderBy: { name: "asc" },
    }) : [],
    member.canAddProducts ? prisma.productStock.findMany({
      where: { branchId, stock: { gt: 0 }, product: { active: true, isDemo: false } },
      select: { product: { select: { id: true, name: true, price: true } } },
      orderBy: { product: { name: "asc" } },
    }) : [],
  ]);
  const opciones = servicios.map(s => ({ id: s.id, label: `${s.name} · ${s.durationMin} min · ${formatCOP(s.price)}` }));
  return <>
    <PageHeader title="Mi agenda" />
    <form className="mb-6 flex flex-wrap items-center gap-3" action="/admin/agenda">
      <Link href={`?desde=${sumarDias(fecha, -1)}`}>← Anterior</Link>
      <input key={fecha} type="date" aria-label="Fecha" name="desde" defaultValue={fecha} className="border border-stone p-2" />
      <button className="btn btn-outline">Ver día</button>
      <Link href="/admin/agenda">Hoy</Link>
      <Link href={`?desde=${siguiente}`}>Siguiente →</Link>
    </form>
    {!citas.length && <EmptyState title="No tienes citas este día." />}
    {citas.map(c => (
      <article key={c.id} className="mb-4 space-y-3 rounded-xl border border-stone bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <strong>{horaBogota(c.startsAt)} – {horaBogota(c.endsAt)}</strong>
          <Badge tone={TONO[c.status]}>{ETIQUETA[c.status]}</Badge>
        </div>
        <h2 className="font-display text-xl">{c.clientName}</h2>
        <p>{c.service.name} · {formatCOP(c.priceOverride ?? c.service.price)}</p>
        {c.notes && <p className="text-sm text-muted">{c.notes}</p>}
        {c.items.map(item => <p key={item.id}>+ {item.quantity} × {item.name} · {formatCOP(item.quantity * item.unitPrice)}</p>)}
        {["PENDIENTE", "CONFIRMADA"].includes(c.status) && (
          <CambioCita cita={c.id} version={c.updatedAt.toISOString()} acciones={[
            { tipo: "reemplazar", texto: "Cambiar servicio", opciones: member.canReplaceService ? opciones.filter(s => s.id !== c.serviceId) : [] },
            { tipo: "servicio", texto: "Añadir servicio", opciones: member.canAddServices ? opciones : [] },
            { tipo: "producto", texto: "Añadir producto", opciones: productos.map(({ product }) => ({
              id: product.id, label: `${product.name} · ${formatCOP(product.price)}`,
            })) },
          ]} />
        )}
      </article>
    ))}
  </>;
}
