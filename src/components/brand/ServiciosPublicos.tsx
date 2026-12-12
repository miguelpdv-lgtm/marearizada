import Link from "next/link";

import { IconFlecha, IconReservas } from "@/components/ui/icons";
import { OlasDecorativas } from "@/components/brand/OlasDecorativas";
import {
  descripcionPublica,
  imagenServicio,
  rutaReserva,
  rutaServicio,
  textoPrecio,
  type AgendaPublica,
  type ServicioPublico,
} from "@/lib/servicios-publicos";

export function ServiciosPublicos({
  servicios,
  agenda,
  titulo,
  descripcion,
}: {
  servicios: ServicioPublico[];
  agenda: AgendaPublica;
  titulo: string;
  descripcion: string;
}) {
  const grupos = servicios.reduce<{ nombre: string; slug: string; servicios: ServicioPublico[] }[]>((acc, servicio) => {
    let grupo = acc.find((item) => item.slug === servicio.category.slug);
    if (!grupo) {
      grupo = { nombre: servicio.category.name, slug: servicio.category.slug, servicios: [] };
      acc.push(grupo);
    }
    grupo.servicios.push(servicio);
    return acc;
  }, []);

  return <section className={`home-service-catalog home-service-catalog--${agenda.toLowerCase()}`}>
    <OlasDecorativas tono={agenda === "NAILS" ? "nails" : "salon"} />
    <div className="home-wrap">
      <p className="home-subtitle">{agenda === "NAILS" ? "Cuidado, color y detalle" : "Un plan para tu patrón"}</p>
      <h1>{titulo}</h1>
      <p className="home-service-catalog-intro">{descripcion}</p>
      {grupos.length ? grupos.map((grupo) => <section className="home-service-group" key={grupo.slug} aria-labelledby={`grupo-${grupo.slug}`}>
        {grupos.length > 1 && <h2 id={`grupo-${grupo.slug}`}>{grupo.nombre}</h2>}
        <ul className="home-public-service-grid">
          {grupo.servicios.map((servicio) => {
            const detalle = rutaServicio(servicio, agenda);
            const resumen = descripcionPublica(servicio);
            const precio = textoPrecio(servicio);
            return <li key={servicio.id}>
              <article className="home-public-service">
                <Link className="home-public-service-image" href={detalle} aria-label={`Conocer ${servicio.name}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element -- Las imágenes de servicios se administran desde Supabase. */}
                  <img src={imagenServicio(servicio, agenda, grupo.servicios.indexOf(servicio))} alt="" loading="lazy" />
                </Link>
                <div className="home-public-service-copy">
                  <p className="home-public-service-category">{grupo.nombre}</p>
                  <h3><Link href={detalle}>{servicio.name}</Link></h3>
                  {resumen && <p className="home-public-service-description">{resumen}</p>}
                  <p className="home-public-service-meta">
                    <span>{servicio.durationMin} min aprox.</span>
                    {precio && <><span aria-hidden="true">·</span><strong>{precio}</strong></>}
                  </p>
                  <div className="home-public-service-actions">
                    <Link className="home-public-service-detail" href={detalle}>Ver servicio <IconFlecha className="home-button-icon" /></Link>
                    <Link className="home-public-service-book" href={rutaReserva(servicio)} aria-label={`Agendar ${servicio.name}`}><IconReservas className="home-button-icon" /> Agendar</Link>
                  </div>
                </div>
              </article>
            </li>;
          })}
        </ul>
      </section>) : <p className="home-nails-empty">Estamos actualizando la carta. Vuelve pronto para ver los servicios disponibles.</p>}
      <Link className="home-text-link" href={agenda === "NAILS" ? "/nails" : "/#servicios"}>Volver a {agenda === "NAILS" ? "Nails" : "Marea Rizada"}</Link>
    </div>
  </section>;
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
