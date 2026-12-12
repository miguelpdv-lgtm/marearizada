import type { Metadata } from "next";
import Link from "next/link";

import { getServiciosPublicos, rutaReserva, rutaServicio, textoPrecio } from "@/lib/servicios-publicos";
import { IconFlecha, IconInstagram, IconReservas } from "@/components/ui/icons";
import { OlasDecorativas } from "@/components/brand/OlasDecorativas";

import { BrandShell } from "../BrandShell";
import "../portada.css";

export const metadata: Metadata = {
  title: "Nails",
  description: "Manicura y pedicura en Marea Rizada Nails.",
};

export default async function NailsPage() {
  const servicios = await getServiciosPublicos("NAILS");
  const reservarNails = servicios[0] ? rutaReserva(servicios[0]) : "/reservar";

  return <BrandShell>
    <section className="home-brand-banner home-brand-banner--nails" aria-labelledby="nails-titulo">
      <div className="home-wrap home-brand-banner-copy">
        <p className="home-subtitle">Marea Rizada · Nails</p>
        <h1 id="nails-titulo">Manos cuidadas.<br />A tu ritmo.</h1>
        <p>Manicura y pedicura con la misma calma y cuidado de Marea.</p>
        <div className="home-hero-actions"><Link className="home-button home-button--foam" href={reservarNails}><IconReservas className="home-button-icon" />Agendar en Nails</Link><Link className="home-button home-button--outline" href="/">Conocer Marea Rizada <IconFlecha className="home-button-icon" /></Link></div>
      </div>
    </section>

    <section className="home-services home-nails-services-section" aria-labelledby="nails-servicios-titulo"><OlasDecorativas tono="nails" /><div className="home-wrap">
      <div className="home-services-heading"><div><p className="home-subtitle">Un momento para ti</p><h2 id="nails-servicios-titulo">Elige tu servicio</h2></div><a className="home-family-instagram" href="https://instagram.com/marea.rizada_nails" target="_blank" rel="noopener noreferrer"><IconInstagram className="home-button-icon" /> Ver diseños</a></div>
      {servicios.length ? <ul className="home-nails-services">{servicios.map((servicio) => <li key={servicio.id}>
        <div><h3><Link href={rutaServicio(servicio, "NAILS")}>{servicio.name}</Link></h3>{servicio.tagline && <p>{servicio.tagline}</p>}<small>{servicio.durationMin} min aprox.</small></div>{textoPrecio(servicio) && <strong>{textoPrecio(servicio)}</strong>}
        <Link className="home-nails-service-link" href={rutaServicio(servicio, "NAILS")}>Ver detalle <IconFlecha className="home-button-icon" /></Link>
      </li>)}</ul> : <p className="home-nails-empty">Estamos preparando la carta de servicios. Escríbenos para conocer las opciones.</p>}
      <Link className="home-text-link" href="/nails/servicios">Ver todos los servicios <IconFlecha className="home-button-icon" /></Link>
      <Link className="home-button home-button--outline home-nails-cta" href={reservarNails}><IconReservas className="home-button-icon" />Agendar en Nails</Link>
    </div></section>

    <section className="home-nails-note"><OlasDecorativas tono="nails" /><div className="home-wrap"><img src="/landing/unsplash/nails-detail.webp" alt="Manos con manicura en tonos rosados" loading="lazy" /><div><p className="home-subtitle">Marea Rizada Nails</p><h2>Cuidado que se nota, calma que se siente.</h2><a className="home-family-instagram" href="https://instagram.com/marea.rizada_nails" target="_blank" rel="noopener noreferrer"><IconInstagram className="home-button-icon" />Ver trabajos en Instagram <IconFlecha className="home-button-icon" /></a></div></div></section>
  </BrandShell>;
}
