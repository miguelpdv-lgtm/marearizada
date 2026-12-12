import type { Metadata } from "next";
import Link from "next/link";

import { prisma } from "@/lib/db";
import { getSettings } from "@/lib/site";
import { hoyBogota } from "@/lib/agenda";
import { pasarelaActiva } from "@/lib/pasarela";
import { etiquetaPromocion, mejorDescuento, promocionesVigentes } from "@/lib/promociones";
import { whatsappLink } from "@/lib/format";
import { ReservaFlow } from "./ReservaFlow";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Agenda tu cita",
  description:
    "Agenda tu cita en Marea Rizada: elige el servicio, la profesional, el día y la hora.",
  alternates: { canonical: "/reservar" },
};

export default async function ReservarPage({
  searchParams,
}: {
  searchParams: Promise<{ servicio?: string }>;
}) {
  const { servicio: servicioInicial } = await searchParams;
  const settings = await getSettings();
  const activa = settings.bool("phase.bookingEnabled");

  const [sede, categorias, equipo, promociones] = await Promise.all([
    prisma.branch.findFirst({ where: { active: true }, orderBy: { order: "asc" } }),
    prisma.serviceCategory.findMany({
      where: { active: true },
      orderBy: { order: "asc" },
      include: {
        services: { where: { active: true, bookable: true }, orderBy: { order: "asc" } },
      },
    }),
    prisma.teamMember.findMany({
      where: { active: true },
      orderBy: { order: "asc" },
      include: { services: { select: { serviceId: true } } },
    }),
    promocionesVigentes(),
  ]);
  // Las automáticas se muestran en la lista; los cupones solo piden el campo.
  const automaticas = promociones.filter((p) => !p.code);
  const hayCupones = promociones.some((p) => p.code && p.channel !== "MOSTRADOR");

  const lineas = categorias
    .filter((c) => c.services.length > 0)
    .map((c) => {
      const nails = c.agenda === "NAILS";
      return {
        id: c.id,
        name: c.name,
        description: c.description,
        variante: nails ? ("nails" as const) : ("salon" as const),
        // El patrón de rizo solo tiene sentido en los servicios de cabello.
        pidePatron: !nails && /rizo|cabello|pelo/i.test(`${c.slug} ${c.name}`),
        servicios: c.services
          .filter((s) => !s.branchId || s.branchId === sede?.id)
          .map((s) => {
            const promo = mejorDescuento(
              { tipo: "SERVICIO", id: s.id, categoriaId: s.categoryId, precio: s.price },
              automaticas,
              "TIENDA",
            );
            return {
              id: s.id,
              name: s.name,
              tagline: s.tagline,
              durationMin: s.durationMin,
              price: s.price,
              priceFrom: s.priceFrom,
              hidePrice: s.hidePrice,
              promo: promo ? { etiqueta: etiquetaPromocion(promo.promocion), precioFinal: promo.precioFinal } : null,
            };
          }),
      };
    })
    .filter((l) => l.servicios.length > 0);

  // El abono es obligatorio: sin pasarela de pagos no se abre la reserva.
  const sinPasarela = !pasarelaActiva();
  if (!activa || !sede || lineas.length === 0 || sinPasarela) {
    const wa = whatsappLink(
      settings.get("contact.whatsapp"),
      "¡Hola Marea Rizada! Quiero agendar una cita.",
    );

    return (
      <section className="rf-paused">
        <div className="home-wrap">
          <h1>
            {sinPasarela ? "El agendamiento en línea estará disponible pronto" : "El agendamiento en línea está en pausa"}
          </h1>
          <p>Escríbenos y te ayudamos a agendar tu visita.</p>
          <div className="rf-paused-actions">
            {wa && (
              <a href={wa} target="_blank" rel="noopener noreferrer" className="home-button home-button--foam">
                Escribir por WhatsApp
              </a>
            )}
            <Link href="/" className="home-button home-button--outline">
              Volver al inicio
            </Link>
          </div>
        </div>
      </section>
    );
  }

  return (
    <ReservaFlow
      hoy={hoyBogota()}
      maxDias={Number(settings.get("booking.maxDaysAhead", "60")) || 60}
      servicioInicial={servicioInicial}
      hayCupones={hayCupones}
      sede={{
        id: sede.id,
        name: sede.name,
        address: sede.address,
        whatsapp: sede.whatsapp ?? settings.get("contact.whatsapp") ?? null,
      }}
      lineas={lineas}
      equipo={equipo
        .filter((p) => !p.branchId || p.branchId === sede.id)
        .map((p) => ({
          id: p.id,
          name: p.name,
          specialty: p.specialty,
          imageUrl: p.imageUrl,
          servicios: p.services.map((s) => s.serviceId),
        }))}
    />
  );
}
