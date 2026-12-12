import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { ServicioDetallePublico } from "@/components/brand/ServiciosPublicos";
import { BrandShell } from "../../BrandShell";
import { descripcionPublica, getServicioPublico, getServiciosPublicos } from "@/lib/servicios-publicos";
import { urlSitio } from "@/lib/site";

type Props = { params: Promise<{ slug: string }> };

export const dynamic = "force-dynamic";

async function cargar(slug: string) {
  return getServicioPublico(slug, "SALON");
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const servicio = await cargar(slug);
  if (!servicio) return { title: "Servicio no disponible", robots: { index: false, follow: true } };
  const description = descripcionPublica(servicio) || servicio.tagline || `Conoce ${servicio.name} en Marea Rizada, Cartagena.`;
  return {
    title: `${servicio.name} en Cartagena`,
    description: description.slice(0, 160),
    alternates: { canonical: `/servicios/${servicio.slug}` },
    openGraph: { title: `${servicio.name} · Marea Rizada`, description: description.slice(0, 160), type: "website" },
  };
}

export default async function ServicioPage({ params }: Props) {
  const { slug } = await params;
  const [servicio, todos] = await Promise.all([cargar(slug), getServiciosPublicos("SALON")]);
  if (!servicio) notFound();
  const description = descripcionPublica(servicio) || servicio.tagline || `${servicio.name} en Marea Rizada, Cartagena.`;
  const base = urlSitio();
  const schema = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: servicio.name,
    description,
    serviceType: servicio.category.name,
    provider: { "@type": "BeautySalon", name: "Marea Rizada", url: `${base}/` },
    areaServed: { "@type": "City", name: "Cartagena" },
    ...(servicio.hidePrice || servicio.price <= 0 ? {} : { offers: { "@type": "Offer", price: servicio.price, priceCurrency: "COP", availability: "https://schema.org/InStock", url: `${base}/reservar?servicio=${encodeURIComponent(servicio.id)}` } }),
  };
  const relacionados = todos.filter((item) => item.id !== servicio.id && item.category.id === servicio.category.id).slice(0, 3);
  return <BrandShell>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />
    <ServicioDetallePublico servicio={servicio} relacionados={relacionados} agenda="SALON" />
  </BrandShell>;
}
