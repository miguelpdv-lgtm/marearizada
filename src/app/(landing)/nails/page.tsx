import type { Metadata } from "next";
import Link from "next/link";

import { prisma } from "@/lib/db";
import { formatCOP } from "@/lib/format";

import { BrandShell, Olas } from "../BrandShell";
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
    <section className="home-hero home-secondary-hero home-secondary-hero--nails" aria-labelledby="nails-titulo">
      <img className="home-facade" src="/landing/figma/nails.png" alt="Manicura de Marea Rizada Nails" fetchPriority="high" />
      <div className="home-wrap home-hero-content"><p className="home-subhero-kicker">Marea Rizada · Nails</p>
        <h1 id="nails-titulo">Manos cuidadas.<br />A tu ritmo.</h1>
        <p>Manicura y pedicura con la misma calma y cuidado de Marea.</p>
        <div className="home-hero-actions"><Link className="home-button home-button--foam" href={reservarNails}>Ver servicios y reservar</Link><Link className="home-button home-button--shop" href="/">Conocer Marea Rizada</Link></div>
      </div><Olas lugar="portada" />
    </section>

    <section className="home-services" aria-labelledby="nails-servicios-titulo"><div className="home-wrap">
      <p className="home-subtitle">Marea Rizada Nails</p><h2 id="nails-servicios-titulo">Elige tu momento</h2>
      {servicios.length ? <ul className="home-nails-services">{servicios.map((servicio) => <li key={servicio.id}>
        <div><h3>{servicio.name}</h3>{servicio.tagline && <p>{servicio.tagline}</p>}<small>{servicio.durationMin} min aprox.</small></div><strong>{formatCOP(servicio.price)}</strong>
      </li>)}</ul> : <p className="home-nails-empty">Estamos preparando la carta de servicios. Escríbenos para conocer las opciones.</p>}
      <Link className="home-button home-button--outline home-nails-cta" href={reservarNails}>Reservar en Nails</Link>
    </div></section>

    <section className="home-nails-note"><div className="home-wrap"><img src="/landing/figma/nails.png" alt="Detalle de un servicio de manicura" loading="lazy" /><div><h2>Cuidado que se nota, calma que se siente.</h2><a className="home-family-instagram" href="https://instagram.com/marea.rizada_nails" target="_blank" rel="noopener noreferrer">Ver trabajos en Instagram ↗</a></div></div></section>
  </BrandShell>;
}
