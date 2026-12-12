import type { Metadata } from "next";
import Link from "next/link";

import { prisma } from "@/lib/db";
import { formatCOP } from "@/lib/format";
import { IconFlecha, IconInstagram, IconReservas } from "@/components/ui/icons";

import { BrandShell } from "../BrandShell";
import "../portada.css";

export const metadata: Metadata = {
  title: "Nails",
  description: "Manicura y pedicura en Marea Rizada Nails.",
};

export default async function NailsPage() {
  let servicios: { id: string; name: string; tagline: string | null; durationMin: number; price: number }[] = [];
  try {
    const categorias = await prisma.serviceCategory.findMany({
      where: { active: true, agenda: "NAILS" }, orderBy: { order: "asc" },
      include: { services: { where: { active: true, bookable: true }, orderBy: { order: "asc" } } },
    });
    servicios = categorias.flatMap((categoria) => categoria.services);
  } catch { /* La estructura y el contenido de prueba siguen visibles sin conexión local. */ }
  const reservarNails = servicios[0] ? `/reservar?servicio=${encodeURIComponent(servicios[0].id)}` : "/reservar";

  return <BrandShell>
    <section className="home-nails-banner" aria-labelledby="nails-titulo">
      <div className="home-wrap home-nails-banner-inner">
        <div className="home-nails-banner-copy"><p className="home-subtitle">Marea Rizada · Nails</p>
          <h1 id="nails-titulo">Manos cuidadas.<br />A tu ritmo.</h1>
          <p>Manicura y pedicura con la misma calma y cuidado de Marea.</p>
          <div className="home-hero-actions"><Link className="home-button home-button--foam" href={reservarNails}><IconReservas className="home-button-icon" />Ver servicios y reservar</Link><Link className="home-button home-button--outline" href="/">Conocer Marea Rizada <IconFlecha className="home-button-icon" /></Link></div>
        </div>
        <img src="/landing/unsplash/nails-service.webp" alt="Una especialista realiza una manicura en el salón" fetchPriority="high" />
      </div>
    </section>

    <section className="home-services" aria-labelledby="nails-servicios-titulo"><div className="home-wrap">
      <div className="home-services-heading"><div><p className="home-subtitle">Un momento para ti</p><h2 id="nails-servicios-titulo">Elige tu servicio</h2></div><a className="home-family-instagram" href="https://instagram.com/marea.rizada_nails" target="_blank" rel="noopener noreferrer"><IconInstagram className="home-button-icon" /> Ver diseños</a></div>
      {servicios.length ? <ul className="home-nails-services">{servicios.map((servicio) => <li key={servicio.id}>
        <div><h3>{servicio.name}</h3>{servicio.tagline && <p>{servicio.tagline}</p>}<small>{servicio.durationMin} min aprox.</small></div><strong>{formatCOP(servicio.price)}</strong>
      </li>)}</ul> : <p className="home-nails-empty">Estamos preparando la carta de servicios. Escríbenos para conocer las opciones.</p>}
      <Link className="home-button home-button--outline home-nails-cta" href={reservarNails}><IconReservas className="home-button-icon" />Reservar en Nails</Link>
    </div></section>

    <section className="home-nails-note"><div className="home-wrap"><img src="/landing/unsplash/nails-detail.webp" alt="Manos con manicura en tonos rosados" loading="lazy" /><div><p className="home-subtitle">Marea Rizada Nails</p><h2>Cuidado que se nota, calma que se siente.</h2><a className="home-family-instagram" href="https://instagram.com/marea.rizada_nails" target="_blank" rel="noopener noreferrer"><IconInstagram className="home-button-icon" />Ver trabajos en Instagram <IconFlecha className="home-button-icon" /></a></div></div></section>
  </BrandShell>;
}
