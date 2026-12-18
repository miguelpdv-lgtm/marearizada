/* eslint-disable @next/next/no-img-element -- The prototype supplies exact local image assets and crops. */
import type { CSSProperties } from "react";
import { getMediaSlots } from "@/lib/site";
import { BotonCarrito } from "@/components/brand/Carrito";
import Link from "next/link";

import { prepararIntro } from "@/lib/marea/prepararIntro";
import { descripcionPublica, getServiciosPublicos, imagenServicio, rutaServicio, textoPrecio } from "@/lib/servicios-publicos";
import { IconCarrito, IconFlecha, IconInstagram, IconReservas } from "@/components/ui/icons";

import { Comparador, MenuMovil, MovimientoMarea, PuntosCarrusel } from "./interacciones";
import "./portada.css";

import { generateMetadata as getSiteMetadata } from "../(site)/layout";

export async function generateMetadata() {
  return process.env.DATABASE_URL ? getSiteMetadata() : {};
}

const assets = "/landing/figma/";
const externa = { target: "_blank", rel: "noopener noreferrer" } as const;
const familia = [
  ["salon", "Marea Rizada", "Salud capilar, diagnóstico, corte y tratamientos para rizos.", "marea.rizada", "1e1e4b4c5c71ff91.svg"],
  ["shop", "Marea Rizada Shop", "Los productos que usamos en el salón, para tu rutina en casa.", "marearizada_shop", "58b67910873864ae.svg"],
  ["nails", "Marea Rizada Nails", "Manicura con el mismo cuidado y la misma calma.", "marea.rizada_nails", "d5efd002847f8038.svg"],
] as const;
const pasos = [
  ["Corte en seco", "Cortamos rizo a rizo con el cabello seco para respetar su caída natural."],
  ["Corte en mojado", "Mojamos el cabello y refinamos el corte para ajustar la forma."],
  ["Definición", "Definimos y secamos los rizos para que se vea la forma de cada mechón."],
] as const;
const preguntas = [
  ["¿Necesito saber qué tipo de rizo tengo?", "No. En el diagnóstico observamos tu patrón y el estado de tu cabello. Es normal tener varias texturas a la vez."],
  ["¿Puedo venir si estoy dejando de alisarme?", "Sí. Podemos ayudarte a cuidar la transición y decidir contigo cuánto cortar en cada visita."],
  ["¿Cómo reservo mi cita?", "Elige el servicio, la profesional, el día y la hora desde nuestra agenda. Allí verás la disponibilidad actual."],
] as const;
const enlaces = [["Servicios", "/servicios"], ["Nails", "/nails"], ["Shop", "/shop"]] as const;
const capas = [
  ["b064e9f24d3d52ca.svg", "2109b8f065df09e8.svg", "24d8ef8e9a9ff5d8.svg", "3fef00c13424fca3.svg"],
  ["072dcf49a2bd929a.svg", "83cb1f0a2c0c851d.svg", "cfd4a488e6d529bd.svg", "aef6405c5357c569.svg"],
  ["d66aeab25efc5edb.svg", "17926fc6ec3b1ba7.svg", "607d332162630043.svg", "7eef9cdc7755ea31.svg"],
] as const;

function Olas({ lugar }: { lugar: "portada" | "pie" }) {
  return (
    <div className={"home-waves home-waves--" + lugar} aria-hidden="true">
      {capas.map(([agua, espuma, aguaMovil, espumaMovil]) => (
        <div className="home-wave" key={agua} style={{
          "--agua-escritorio": "url(" + assets + agua + ")",
          "--espuma-escritorio": "url(" + assets + espuma + ")",
          "--agua-movil": "url(" + assets + aguaMovil + ")",
          "--espuma-movil": "url(" + assets + espumaMovil + ")",
        } as CSSProperties} />
      ))}
    </div>
  );
}

function Isotipo({ archivo = "1e1e4b4c5c71ff91.svg" }: { archivo?: string }) {
  return <span className={"home-mark" + (archivo === "1e1e4b4c5c71ff91.svg" ? "" : " home-mark--familia")} aria-hidden="true">
    <span><img src={assets + archivo} alt="" /></span>
  </span>;
}

export const dynamic = "force-dynamic";

export default async function Portada() {
  const [catalogo, medios] = await Promise.all([
    getServiciosPublicos("SALON"),
    getMediaSlots().catch((error) => {
      console.error("No se pudieron leer las fotos de portada", error);
      return null;
    }),
  ]);
  const servicios = catalogo.slice(0, 4);
  const foto = (nombre: string) =>
    medios?.get(`portada.${nombre}`)?.url || assets + nombre + ".png";
  return (
    <div className="marea-home" id="inicio">
      <script dangerouslySetInnerHTML={{ __html: prepararIntro }} />
      <MovimientoMarea />
      <a className="home-skip" href="#contenido">Saltar al contenido</a>
      <header className="home-header">
        <div className="home-wrap home-nav">
          <a className="home-brand" href="#inicio" aria-label="Marea Rizada, inicio">
            <Isotipo /><span>Marea <br />Rizada.</span>
          </a>
          <nav className="home-navlinks" aria-label="Navegación principal">
            {enlaces.map(([nombre, url]) => <a key={url} href={url}>{nombre}</a>)}
          </nav>
          <div className="home-nav-actions">
            <Link className="home-button home-button--outline" href="/reservar"><IconReservas className="home-button-icon" />Agendar cita</Link>
            <BotonCarrito /><MenuMovil enlaces={enlaces} />
          </div>
        </div>
      </header>

      <main id="contenido">
        <section className="home-hero" aria-labelledby="titulo">
          <img className="home-facade" src={foto("fachada")} alt="Fachada y mural del salón Marea Rizada" fetchPriority="high" />
          <div className="home-wrap home-hero-content">
            <h1 id="titulo">Tu pelo.<br />Tus rizos.</h1>
            <p>Salón de ondas, rizos y crespos. Diagnóstico y cuidado del 2A al 4C.</p>
            <div className="home-hero-actions">
              <Link className="home-button home-button--foam" href="/reservar"><IconReservas className="home-button-icon" />Agendar cita</Link>
              <Link className="home-button home-button--shop" href="/shop"><IconCarrito className="home-button-icon" />Comprar productos</Link>
            </div>
          </div>
          <Olas lugar="portada" />
        </section>

        <section className="home-services" id="servicios" aria-labelledby="servicios-titulo">
          <div className="home-wrap">
            <div className="home-services-heading">
              <h2 id="servicios-titulo">Servicios para tus rizos</h2>
              <Link className="home-services-all" href="/servicios">Ver todos <IconFlecha className="home-button-icon" /></Link>
            </div>
            {servicios.length > 0 && <p className="home-services-hint">Desliza para conocer los servicios disponibles.</p>}
            <ul className="home-service-grid" id="servicios-carrusel">
              {servicios.map((servicio, index) => {
                const detalle = descripcionPublica(servicio);
                const precio = textoPrecio(servicio);
                return <li key={servicio.id}>
                  <Link className="home-service" href={rutaServicio(servicio, "SALON")}>
                    <img className="home-card-photo" src={imagenServicio(servicio, "SALON", index)} alt="" loading="lazy" />
                    <div className="home-card-copy">
                      <div><h3>{servicio.name}</h3>{detalle && <p>{detalle}</p>}<span className="home-service-meta">{servicio.durationMin} min aprox.{precio ? ` · ${precio}` : ""}</span></div>
                      <span className="home-card-action">Ver servicio <IconFlecha className="home-button-icon" /></span>
                    </div>
                  </Link>
                </li>;
              })}
            </ul>
            <PuntosCarrusel id="servicios-carrusel" nombres={servicios.map((servicio) => servicio.name)} />
            {servicios.length === 0 && <p className="home-nails-empty">Estamos actualizando los servicios disponibles. <Link href="/reservar">Puedes consultar la agenda.</Link></p>}
          </div>
        </section>

        <section className="home-method" id="metodo" aria-labelledby="metodo-titulo">
          <div className="home-method-inner">
            <header className="home-method-intro">
              <h2 id="metodo-titulo">El método Marea Rizada</h2>
              <p>Damos forma a tus rizos en tres etapas.</p>
            </header>
            <div className="home-method-images">
              <figure className="home-method-pair">
                <div><img src={foto("antes")} alt="Cabello seccionado antes del corte en seco" loading="lazy" /><span>Antes · En seco</span></div>
                <div><img src={foto("despues")} alt="Rizos definidos después del servicio" loading="lazy" /><span>Después · Definido</span></div>
              </figure>
              <Comparador antes={foto("antes")} despues={foto("despues")} control={assets + "0439d8375585fe92.svg"} />
            </div>
            <div className="home-method-body">
              <ol className="home-steps">
                {pasos.map(([titulo, descripcion], i) => (
                  <li key={titulo}>
                    <span className="mr-tide-loader home-step-icon" style={{ "--level": ["22%", "46%", "70%"][i] } as CSSProperties} aria-hidden="true" />
                    <div><span className="home-step-label">Paso {i + 1}</span><h3>{titulo}</h3><p>{descripcion}</p></div>
                  </li>
                ))}
              </ol>
              <Link className="home-button home-button--outline" href="/reservar"><IconReservas className="home-button-icon" />Agendar cita</Link>
            </div>
          </div>
        </section>

        <div className="home-patterns">
          <ul className="home-wrap" aria-label="Patrones de cabello">
            {[["2", "Ondas"], ["3", "Rizos"], ["4", "Crespos"]].map(([numero, nombre]) => (
              <li key={numero}>
                <span className="home-pattern-wide">{numero}A&nbsp; / &nbsp;{numero}B&nbsp; / &nbsp;{numero}C</span>
                <span className="home-pattern-narrow">{numero}A–{numero}C</span>
                <span className="home-pattern-dot" aria-hidden="true">·</span>
                <span>{nombre}</span>
              </li>
            ))}
          </ul>
        </div>

        <section className="home-family" id="familia" aria-labelledby="familia-titulo">
          <div className="home-family-inner">
            <h2 id="familia-titulo">Salón, shop y nails</h2>
            <p className="home-family-subtitle">La familia Marea</p>
            <ul className="home-family-grid">
              {familia.map(([tipo, nombre, descripcion, cuenta, marca]) => (
                <li key={tipo} id={tipo}>
                  <div className={"home-family-card home-family-card--" + tipo}>
                    <img className="home-card-photo" src={foto(tipo)} alt="" loading="lazy" />
                    <div className="home-family-copy">
                      <Isotipo archivo={marca} />
                      <div><h3>{nombre}</h3><p>{descripcion}</p></div>
                      <div className="home-family-actions">
                        <Link className="home-family-primary" href={tipo === "salon" ? "/servicios" : `/${tipo}`}>
                          {tipo === "salon" ? "Ver servicios" : tipo === "shop" ? "Ver productos" : "Explorar Nails"} <IconFlecha className="home-button-icon" />
                        </Link>
                        <a className="home-family-instagram" href={`https://instagram.com/${cuenta}`} {...externa}>
                          Instagram <IconInstagram className="home-button-icon" />
                        </a>
                      </div>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="home-questions" id="preguntas" aria-labelledby="preguntas-titulo">
          <div className="home-wrap home-questions-inner">
            <div className="home-questions-intro">
              <h2 id="preguntas-titulo">Preguntas antes de tu primera cita.</h2>
              <p>Ven como eres. Empezamos por entender tu pelo.</p>
            </div>
            <dl>{preguntas.map(([pregunta, respuesta]) => <div key={pregunta}><dt>{pregunta}</dt><dd>{respuesta}</dd></div>)}</dl>
          </div>
        </section>

        <section className="home-closing" id="reservar" aria-labelledby="reserva-titulo">
          <Isotipo />
          <h2 id="reserva-titulo">Tu rizo está<br />esperando su marea</h2>
          <p>Empieza por un diagnóstico. Sin prisas y sin promesas de milagro: con un plan.</p>
          <Link className="home-button home-button--closing" href="/reservar">
            Agendar mi cita <IconReservas className="home-button-icon" />
          </Link>
          <a className="home-closing-handle" href="https://instagram.com/marea.rizada" {...externa}>@marea.rizada</a>
        </section>
      </main>

      <footer className="home-footer">
        <Olas lugar="pie" />
        <div className="home-footer-body">
          <div><p>© {new Date().getFullYear()} Marea Rizada · Expertos en salud capilar</p>
            <nav aria-label="Enlaces del pie de página">
              <span>{familia.map(([, , , cuenta], i) => <a key={cuenta} href={`https://instagram.com/${cuenta}`} {...externa}>{["Instagram", "Shop", "Nails"][i]}</a>)}</span>
              <span><Link href="/reservar/cambiar">Cambiar mi cita</Link><Link href="/legal/terminos">Términos</Link><Link href="/legal/privacidad">Datos personales</Link><Link href="/admin" prefetch={false}>Acceso del equipo</Link></span>
            </nav>
          </div>
        </div>
      </footer>
    </div>
  );
}
