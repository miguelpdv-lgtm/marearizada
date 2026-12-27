"use client";

import { useEffect, useRef } from "react";

const pila: (() => void)[] = [];
let overflowPrevio = "";

function manejarEscape(e: KeyboardEvent) {
  if (e.key !== "Escape") return;
  const arriba = pila[pila.length - 1];
  if (!arriba) return;
  e.preventDefault();
  e.stopPropagation();
  arriba();
}

/**
 * Se pone dentro de una ventana emergente del panel: la cierra con la tecla
 * Escape y, mientras haya al menos una abierta, evita que la página de fondo
 * se desplace. Funciona con ventanas apiladas (LIFO): Escape cierra solo la
 * de más arriba.
 */
export function CerrarConEscape({ onCerrar }: { onCerrar: () => void }) {
  const refCerrar = useRef(onCerrar);

  useEffect(() => {
    refCerrar.current = onCerrar;
  }, [onCerrar]);

  useEffect(() => {
    const entrada = () => refCerrar.current();
    if (pila.length === 0) {
      overflowPrevio = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      document.addEventListener("keydown", manejarEscape);
    }
    pila.push(entrada);

    return () => {
      const idx = pila.lastIndexOf(entrada);
      if (idx !== -1) pila.splice(idx, 1);
      if (pila.length === 0) {
        document.removeEventListener("keydown", manejarEscape);
        document.body.style.overflow = overflowPrevio;
      }
    };
  }, []);

  return null;
}
