import { requireUser } from "@/lib/auth";
import Link from "next/link";
import { Suspense } from "react";

import {
  ActiveBadge,
  Badge,
  EmptyState,
  PageHeader,
  Table,
  Td,
  Th,
  Thumb,
} from "@/components/admin/ui";
import { BuscadorLista } from "@/components/admin/BuscadorLista";
import { prisma } from "@/lib/db";
import { formatCOP, formatDuration } from "@/lib/format";

/** Sin tildes ni mayúsculas: "hidratacion" encuentra "Hidratación". */
const normalizar = (t: string) =>
  t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();

export const metadata = { title: "Servicios" };

export default async function ServicesAdminPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; agenda?: string }>;
}) {
  await requireUser();
  const sp = await searchParams;
  const agenda =
    sp.agenda === "SALON" || sp.agenda === "NAILS" ? sp.agenda : undefined;

  const todos = await prisma.service.findMany({
    orderBy: [{ order: "asc" }, { name: "asc" }],
    include: { category: true },
  });

  const q = normalizar(sp.q ?? "");
  const services = todos.filter((s) => {
    if (agenda && (s.category?.agenda ?? "SALON") !== agenda) return false;
    if (!q) return true;
    return [s.name, s.slug, s.category?.name]
      .filter(Boolean)
      .some((campo) => normalizar(String(campo)).includes(q));
  });

  const enlaceAgenda = (valor?: "SALON" | "NAILS") => {
    const p = new URLSearchParams();
    if (valor) p.set("agenda", valor);
    if (sp.q?.trim()) p.set("q", sp.q.trim());
    const qs = p.toString();
    return qs ? `/admin/servicios?${qs}` : "/admin/servicios";
  };

  return (
    <>
      <PageHeader
        title="Servicios"
        description="El catálogo que se muestra en la portada y en las agendas de Salón y Nails."
        action={{ label: "Nuevo servicio", href: "/admin/servicios/nuevo" }}
      />

      <div className="mb-6">
        <Link
          href="/admin/servicios/categorias"
          className="text-[11px] tracking-[0.14em] text-muted uppercase transition-colors hover:text-marea"
        >
          Gestionar categorías →
        </Link>
      </div>

      <div className="mb-5 flex flex-wrap items-center gap-x-4 gap-y-3">
        <Suspense>
          <BuscadorLista placeholder="Buscar servicio o categoría…" />
        </Suspense>
        <div className="admin-chips" role="tablist" aria-label="Filtrar por agenda">
          <Link
            href={enlaceAgenda(undefined)}
            role="tab"
            aria-selected={!agenda}
            className="admin-chip"
          >
            Todos
          </Link>
          <Link
            href={enlaceAgenda("SALON")}
            role="tab"
            aria-selected={agenda === "SALON"}
            className="admin-chip"
          >
            Salón
          </Link>
          <Link
            href={enlaceAgenda("NAILS")}
            role="tab"
            aria-selected={agenda === "NAILS"}
            className="admin-chip"
          >
            Nails
          </Link>
        </div>
        {(q || agenda) && (
          <p className="text-sm text-muted">
            {services.length} de {todos.length} servicios
          </p>
        )}
      </div>

      {todos.length === 0 ? (
        <EmptyState
          title="Todavía no hay servicios"
          description="Crea el primero para que aparezca en el sitio."
          action={{ label: "Nuevo servicio", href: "/admin/servicios/nuevo" }}
        />
      ) : services.length === 0 ? (
        <EmptyState
          title="Ningún servicio coincide con el filtro"
          description="Prueba con otra palabra o cambia de agenda."
        />
      ) : (
        <Table>
          <thead>
            <tr>
              <Th>Servicio</Th>
              <Th>Categoría</Th>
              <Th>Duración</Th>
              <Th>Precio</Th>
              <Th>Estado</Th>
              <Th className="text-right">Acciones</Th>
            </tr>
          </thead>
          <tbody>
            {services.map((service) => {
              const esNails = service.category?.agenda === "NAILS";
              const urlPublica =
                !service.active || !service.bookable
                  ? null
                  : esNails
                    ? `/nails/servicios/${service.slug}`
                    : `/servicios/${service.slug}`;

              return (
                <tr key={service.id} className="transition-colors hover:bg-[#effbfb]">
                  <Td>
                    <div className="flex items-center gap-3">
                      <Thumb src={service.imageUrl} alt={service.name} />
                      <div className="min-w-0 max-w-sm">
                        <p className="truncate text-sm text-ink">{service.name}</p>
                        <p className="truncate text-xs font-normal text-muted">
                          {urlPublica ?? "Solo agenda interna"}
                        </p>
                      </div>
                    </div>
                  </Td>

                  <Td className="text-sm font-normal text-muted">
                    {service.category?.name ?? "—"}
                    {service.category && (
                      <span className="ml-2 text-[10px] tracking-[0.08em] text-clay uppercase">
                        {esNails ? "Nails" : "Salón"}
                      </span>
                    )}
                  </Td>

                  <Td className="text-sm font-normal text-muted">
                    {formatDuration(service.durationMin)}
                  </Td>

                  <Td className="text-sm text-ink">
                    {service.priceFrom && (
                      <span className="mr-1 text-[10px] text-muted uppercase">
                        desde
                      </span>
                    )}
                    {formatCOP(service.price)}
                  </Td>

                  <Td>
                    <div className="flex flex-wrap gap-1.5">
                      <ActiveBadge active={service.active} />
                      {!service.bookable && <Badge tone="warning">Solo panel</Badge>}
                      {service.featured && <Badge tone="gold">Destacado</Badge>}
                    </div>
                  </Td>

                  <Td className="text-right">
                    <div className="flex justify-end gap-4 whitespace-nowrap">
                      {urlPublica && (
                        <Link
                          href={urlPublica}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[10px] tracking-[0.14em] text-muted uppercase transition-colors hover:text-marea"
                        >
                          Ver
                        </Link>
                      )}
                      <Link
                        href={`/admin/servicios/${service.id}`}
                        className="text-[10px] tracking-[0.14em] text-ink uppercase transition-colors hover:text-marea"
                      >
                        Editar
                      </Link>
                    </div>
                  </Td>
                </tr>
              );
            })}
          </tbody>
        </Table>
      )}
    </>
  );
}
