"use client";

import { useEffect, useRef, useState } from "react";

export function MovimientoMarea() {
  useEffect(() => {
    const portada = document.querySelector(".marea-home");
    if (!portada) return;

    let activo = true;
    let limpiarOlas = () => {};
    const burbujas = portada.querySelectorAll(".home-step-icon");
    const observador = new IntersectionObserver((entradas) => {
      for (const { target, isIntersecting } of entradas) {
        target.classList.toggle("home-step-icon--visible", isIntersecting);
      }
    });
    for (const burbuja of burbujas) observador.observe(burbuja);

    async function iniciar() {
      await import("@/lib/marea/tide.js");
      const { iniciarOlas } = await import("@/lib/marea/landing.js");
      if (!activo || !portada) return;
      const olas = iniciarOlas(portada, ["hero", "footer"]);
      limpiarOlas = () => olas.forEach((ola) => ola.destroy());
    }
    void iniciar();

    return () => {
      activo = false;
      observador.disconnect();
      limpiarOlas();
    };
  }, []);

  return null;
}

export function MenuMovil({ enlaces }: { enlaces: readonly (readonly [string, string])[] }) {
  const [abierto, abrir] = useState(false);
  const boton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!abierto) return;
    function cerrarConTeclado(evento: KeyboardEvent) {
      if (evento.key === "Escape") {
        abrir(false);
        boton.current?.focus();
      }
    }
    document.addEventListener("keydown", cerrarConTeclado);
    return () => document.removeEventListener("keydown", cerrarConTeclado);
  }, [abierto]);

  return (
    <div className="home-mobile-menu">
      <button ref={boton} type="button" aria-expanded={abierto} aria-controls="home-mobile-links" onClick={() => abrir(!abierto)}>
        {abierto ? "Cerrar" : "Menú"}
      </button>
      {abierto && <div className="home-menu-backdrop" aria-hidden="true" onClick={() => { abrir(false); boton.current?.focus(); }} />}
      <nav id="home-mobile-links" aria-label="Navegación móvil" hidden={!abierto}>
        {enlaces.map(([nombre, url]) => <a key={url} href={url} onClick={() => abrir(false)}>{nombre}</a>)}
      </nav>
    </div>
  );
}

export function PuntosCarrusel({ id, nombres }: { id: string; nombres: string[] }) {
  const [actual, seleccionar] = useState(0);
  useEffect(() => {
    const pista = document.getElementById(id);
    if (!pista) return;
    function leerPosicion() {
      if (!pista) return;
      const tarjetas = Array.from(pista.children) as HTMLElement[];
      const inicio = tarjetas[0]?.offsetLeft ?? 0;
      const posiciones = tarjetas.map((tarjeta) => Math.abs(tarjeta.offsetLeft - inicio - pista.scrollLeft));
      const alFinal = pista.scrollWidth > pista.clientWidth && pista.scrollWidth - pista.clientWidth - pista.scrollLeft < 3;
      seleccionar(alFinal ? tarjetas.length - 1 : posiciones.indexOf(Math.min(...posiciones)));
    }
    pista.addEventListener("scroll", leerPosicion, { passive: true });
    return () => pista.removeEventListener("scroll", leerPosicion);
  }, [id]);

  return (
    <div className="home-carousel-dots" aria-label="Posición del carrusel">
      {nombres.map((nombre, i) => (
        <button key={nombre} type="button" aria-current={i === actual ? "true" : undefined}
          aria-label={`Ir a ${nombre}`} aria-controls={id}
          onClick={() => {
            const pista = document.getElementById(id);
            const tarjeta = pista?.children[i] as HTMLElement | undefined;
            const primera = pista?.children[0] as HTMLElement | undefined;
            if (tarjeta && primera && pista) pista.scrollTo({
              left: tarjeta.offsetLeft - primera.offsetLeft,
              behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
            });
          }}><span>{i + 1}</span></button>
      ))}
    </div>
  );
}

/* eslint-disable @next/next/no-img-element -- The comparison layers use the exact Figma exports. */
export function Comparador({ antes, despues, control }: { antes: string; despues: string; control: string }) {
  const [posicion, mover] = useState(50);
  return (
    <figure className="home-comparator">
      <div className="home-compare-pane" style={{ left: 0, right: `${100 - posicion}%` }}>
        <img src={antes} alt="Cabello seccionado antes del corte en seco" loading="lazy" />
      </div>
      <div className="home-compare-pane" style={{ left: `${posicion}%`, right: 0 }}>
        <img src={despues} alt="Rizos definidos después del servicio" loading="lazy" />
      </div>
      <span className="home-compare-label">Antes</span>
      <span className="home-compare-label">Después</span>
      <span className="home-compare-handle" style={{ left: `${posicion}%` }} aria-hidden="true">
        <img src={control} width="44" height="44" alt="" />
      </span>
      <input type="range" min="0" max="100" step="1" value={posicion}
        aria-label="Comparar el antes y el después" aria-valuetext={`${posicion} % de la foto de antes`}
        onChange={(evento) => mover(evento.currentTarget.valueAsNumber)} />
    </figure>
  );
}