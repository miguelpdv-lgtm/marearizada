import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { ServicioDetallePublico } from "@/components/brand/ServiciosPublicos";
import { BrandShell } from "../../../BrandShell";
import { descripcionPublica, getServicioPublico, getServiciosPublicos } from "@/lib/servicios-publicos";
import { urlSitio } from "@/lib/site";

type Props = { params: Promise<{ slug: string }> };

export const dynamic = "force-dynamic";

async function cargar(slug: string) {
  return getServicioPublico(slug, "NAILS");
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const servicio = await cargar(slug);
  if (!servicio) return { title: "Servicio no disponible", robots: { index: false, follow: true } };
  const description = descripcionPublica(servicio) || servicio.tagline || `${servicio.name} en Marea Rizada Nails, Cartagena.`;
  return {
    title: `${servicio.name} en Nails`,
    description: description.slice(0, 160),
    alternates: { canonical: `/nails/servicios/${servicio.slug}` },
    openGraph: { title: `${servicio.name} · Marea Rizada Nails`, description: description.slice(0, 160), type: "website" },
  };
}

export default async function NailsServicioPage({ params }: Props) {
  const { slug } = await params;
  const [servicio, todos] = await Promise.all([cargar(slug), getServiciosPublicos("NAILS")]);
  if (!servicio) notFound();
  const description = descripcionPublica(servicio) || servicio.tagline || `${servicio.name} en Marea Rizada Nails, Cartagena.`;
  const base = urlSitio();
  const schema = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: servicio.name,
    description,
    serviceType: servicio.category.name,
    provider: { "@type": "BeautySalon", name: "Marea Rizada Nails", url: `${base}/nails` },
    areaServed: { "@type": "City", name: "Cartagena" },
    ...(servicio.hidePrice || servicio.price <= 0 ? {} : { offers: { "@type": "Offer", price: servicio.price, priceCurrency: "COP", availability: "https://schema.org/InStock", url: `${base}/reservar?servicio=${encodeURIComponent(servicio.id)}` } }),
  };
  const relacionados = todos.filter((item) => item.id !== servicio.id && item.category.id === servicio.category.id).slice(0, 3);
  return <BrandShell>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />
    <ServicioDetallePublico servicio={servicio} relacionados={relacionados} agenda="NAILS" />
  </BrandShell>;
}
