"use client";

import { useRef } from "react";

export function Categorias({ grupos, activa, elegir }: {
  grupos: { nombre: string; cantidad: number }[];
  activa: string; elegir: (categoria: string) => void;
}) {
  const menu = useRef<HTMLElement>(null);
  return <nav className="catalog-filters" aria-label="Categorías" ref={menu}>
    {grupos.map(({ nombre, cantidad }) => <button key={nombre} type="button" aria-pressed={activa === nombre}
      onClick={e => {
        elegir(nombre);
        const top = menu.current?.parentElement?.getBoundingClientRect().top ?? 0;
        if (top < 70) window.scrollBy({ top: top - 88, behavior: "instant" });
        if (menu.current && menu.current.scrollWidth > menu.current.clientWidth)
          menu.current.scrollLeft = e.currentTarget.offsetLeft - 12;
      }}>
      {nombre}<span>{cantidad}</span>
    </button>)}
  </nav>;
}
