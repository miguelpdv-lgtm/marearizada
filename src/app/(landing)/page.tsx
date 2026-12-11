/* eslint-disable @next/next/no-img-element -- The prototype supplies exact local image assets and crops. */
import type { CSSProperties } from "react";
import Link from "next/link";

import { Comparador, MenuMovil, MovimientoMarea, PuntosCarrusel } from "./interacciones";
import "./portada.css";

import { generateMetadata as getSiteMetadata } from "../(site)/layout";

export async function generateMetadata() {
  return process.env.DATABASE_URL ? getSiteMetadata() : {};
}

const assets = "/landing/figma/";
const mensaje = "https://ig.me/m/marea.rizada";
const externa = { target: "_blank", rel: "noopener noreferrer" } as const;
const servicios = [
  ["Diagnóstico capilar", "Revisamos tu patrón, porosidad y cuero cabelludo.", "diagnostico"],
  ["Corte rizo a rizo", "Damos forma mechón a mechón, según cómo cae tu pelo.", "corte"],
  ["Tratamientos y rutina", "Hidratación, nutrición y una rutina para seguir en casa.", "tratamientos"],
  ["Asesoría curly", "Aprende una rutina para cuidar y definir tus rizos en casa.", "asesoria"],
] as const;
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
  ["¿Cómo reservo mi cita?", "Escríbenos por mensaje directo en Instagram. Te contamos la disponibilidad y qué servicio encaja mejor contigo."],
] as const;
const enlaces = [["Servicios", "#servicios"], ["El método", "#metodo"], ["Nails", "#nails"], ["Shop", "#shop"]] as const;
function Isotipo({ archivo = "1e1e4b4c5c71ff91.svg" }: { archivo?: string }) {
  return <span className={"home-mark" + (archivo === "1e1e4b4c5c71ff91.svg" ? "" : " home-mark--familia")} aria-hidden="true">
    <span><img src={assets + archivo} alt="" /></span>
  </span>;
}

export default function Portada() {
  return (
    <div className="marea-home" id="inicio">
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
            <a className="home-button home-button--outline" href={mensaje} {...externa}>Reservar cita</a>
            <MenuMovil enlaces={enlaces} />
          </div>
        </div>
      </header>

      <main id="contenido">
        <section className="home-hero" aria-labelledby="titulo">
          <img className="home-facade" src={assets + "fachada.png"} alt="Fachada y mural del salón Marea Rizada" fetchPriority="high" />
          <div className="home-wrap home-hero-content">
            <h1 id="titulo">Tu pelo.<br />Tus rizos.</h1>
            <p>Salón de ondas, rizos y crespos. Diagnóstico y cuidado del 2A al 4C.</p>
            <a className="home-button home-button--foam" href={mensaje} {...externa}>Reservar cita</a>
          </div>
          <div className="home-waves home-waves--portada" aria-hidden="true"><canvas id="hero-tide" /></div>
        </section>

        <section className="home-services" id="servicios" aria-labelledby="servicios-titulo">
          <div className="home-wrap">
            <h2 id="servicios-titulo">Servicios para tus rizos</h2>
            <p className="home-services-hint">Desliza para explorar los cuatro servicios.</p>
            <ul className="home-service-grid" id="servicios-carrusel">
              {servicios.map(([nombre, descripcion, foto]) => (
                <li key={foto}>
                  <a className="home-service" href={mensaje} {...externa}>
                    <img className="home-card-photo" src={assets + foto + ".png"} alt="" loading="lazy" />
                    <div className="home-card-copy">
                      <div><h3>{nombre}</h3><p>{descripcion}</p></div>
                      <span className="home-card-action">Agendar <span aria-hidden="true">→</span></span>
                    </div>
                  </a>
                </li>
              ))}
            </ul>
            <PuntosCarrusel id="servicios-carrusel" nombres={servicios.map(([nombre]) => nombre)} />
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
                <div><img src={assets + "antes.png"} alt="Cabello seccionado antes del corte en seco" loading="lazy" /><span>Antes · En seco</span></div>
                <div><img src={assets + "despues.png"} alt="Rizos definidos después del servicio" loading="lazy" /><span>Después · Definido</span></div>
              </figure>
              <Comparador antes={assets + "antes.png"} despues={assets + "despues.png"} control={assets + "0439d8375585fe92.svg"} />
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
              <a className="home-button home-button--outline" href={mensaje} {...externa}>Reservar cita</a>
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
                  <a className={"home-family-card home-family-card--" + tipo} href={`https://instagram.com/${cuenta}`} {...externa}>
                    <img className="home-card-photo" src={assets + tipo + ".png"} alt="" loading="lazy" />
                    <div className="home-family-copy">
                      <Isotipo archivo={marca} />
                      <div><h3>{nombre}</h3><p>{descripcion}</p></div>
                      <span className="home-family-handle">@{cuenta} <span aria-hidden="true">→</span></span>
                    </div>
                  </a>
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
            Agendar mi cita <img src={assets + "76a3039a389944fb.svg"} alt="" width="22" height="12" />
          </Link>
          <a className="home-closing-handle" href="https://instagram.com/marea.rizada" {...externa}>@marea.rizada</a>
        </section>
      </main>

      <footer className="home-footer">
        <div className="home-waves home-waves--pie" aria-hidden="true"><canvas id="footer-tide" /></div>
        <div className="home-footer-body">
          <div><p>© {new Date().getFullYear()} Marea Rizada · Expertos en salud capilar</p>
            <nav aria-label="Enlaces del pie de página">
              <span>{familia.map(([, , , cuenta], i) => <a key={cuenta} href={`https://instagram.com/${cuenta}`} {...externa}>{["Instagram", "Shop", "Nails"][i]}</a>)}</span>
              <span><Link href="/reservar/cambiar">Cambiar mi cita</Link><Link href="/legal/terminos">Términos</Link><Link href="/legal/privacidad">Datos personales</Link></span>
            </nav>
          </div>
        </div>
      </footer>
    </div>
  );
}