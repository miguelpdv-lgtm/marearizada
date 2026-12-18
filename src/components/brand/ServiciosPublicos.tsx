import Link from "next/link";

import { IconFlecha, IconReservas } from "@/components/ui/icons";
import { OlasDecorativas } from "@/components/brand/OlasDecorativas";
import { imagenServicio, descripcionPublica, rutaReserva, rutaServicio, textoPrecio, type AgendaPublica, type ServicioPublico } from "@/lib/servicios-publicos";
import { grupoServicio } from "@/lib/grupos";
import { Catalogo } from "./Catalogo";

export function ServiciosPublicos({ servicios, agenda, titulo, descripcion }: {
  servicios: ServicioPublico[]; agenda: AgendaPublica; titulo: string; descripcion: string;
}) {
  const nails = agenda === "NAILS";
  return <>
    <section className={`home-brand-banner mini-hero home-brand-banner--${nails ? "nails" : "salon"}`}>
      <div className="home-wrap home-brand-banner-copy">
        <p className="home-subtitle">Marea Rizada · {nails ? "Nails" : "Salón"}</p>
        <h1>{titulo}</h1><p>{descripcion}</p>
      </div>
    </section>
    {servicios.length ? <Catalogo filas={servicios.map(s => ({
      id: s.id, nombre: s.name, grupo: grupoServicio(s.category.name, s.name),
      meta: s.durationMin + " min aprox.", precio: textoPrecio(s),
      descripcion: descripcionPublica(s), detalle: rutaServicio(s, agenda), reserva: rutaReserva(s),
    }))} /> : <p className="home-nails-empty">Estamos actualizando la carta de servicios.</p>}
  </>;
}

export function ServicioDetallePublico({
  servicio,
  relacionados,
  agenda,
}: {
  servicio: ServicioPublico;
  relacionados: ServicioPublico[];
  agenda: AgendaPublica;
}) {
  const resumen = descripcionPublica(servicio);
  const precio = textoPrecio(servicio);
  const imagen = imagenServicio(servicio, agenda);
  const incluye = servicio.includes?.split("\n").map((item) => item.trim()).filter(Boolean) ?? [];

  return <>
    <section className={`home-service-detail home-service-detail--${agenda.toLowerCase()}`}>
      <OlasDecorativas tono={agenda === "NAILS" ? "nails" : "salon"} />
      <div className="home-wrap home-service-detail-grid">
        <div className="home-service-detail-photo">
          {/* eslint-disable-next-line @next/next/no-img-element -- Imagen controlada por el catálogo de servicios. */}
          <img src={imagen} alt={servicio.name} fetchPriority="high" />
        </div>
        <div className="home-service-detail-copy">
          <nav className="home-breadcrumbs" aria-label="Ruta de navegación">
            <Link href={agenda === "NAILS" ? "/nails" : "/"}>{agenda === "NAILS" ? "Nails" : "Marea Rizada"}</Link>
            <span aria-hidden="true">/</span>
            <Link href={agenda === "NAILS" ? "/nails/servicios" : "/servicios"}>Servicios</Link>
          </nav>
          <h1>{servicio.name}</h1>
          <p className="home-service-detail-category">{servicio.category.name}</p>
          {servicio.tagline && <p className="home-service-detail-tagline">{servicio.tagline}</p>}
          <div className="home-service-detail-meta">
            <span>{servicio.durationMin} min aprox.</span>
            {precio && <strong>{precio}</strong>}
          </div>
          {resumen && <p className="home-service-detail-description">{resumen}</p>}
          {servicio.idealFor && <div className="home-service-detail-note"><h2>Ideal para</h2><p>{servicio.idealFor}</p></div>}
          {incluye.length > 0 && <div className="home-service-detail-note"><h2>El servicio incluye</h2><ul>{incluye.map((item) => <li key={item}>{item}</li>)}</ul></div>}
          <Link className="home-button home-button--foam" href={rutaReserva(servicio)}><IconReservas className="home-button-icon" />Agendar este servicio</Link>
          <p className="home-service-detail-footnote">Al agendar podrás elegir profesional, fecha y hora disponibles.</p>
        </div>
      </div>
    </section>
    {relacionados.length > 0 && <section className="home-service-related" aria-labelledby="servicios-relacionados">
      <div className="home-wrap">
        <h2 id="servicios-relacionados">Otros servicios que pueden interesarte</h2>
        <ul>{relacionados.map((item) => <li key={item.id}>
          <Link href={rutaServicio(item, agenda)}><span>{item.name}</span><span>{item.durationMin} min{textoPrecio(item) ? ` · ${textoPrecio(item)}` : ""}</span><IconFlecha className="home-button-icon" /></Link>
        </li>)}</ul>
      </div>
    </section>}
  </>;
}
