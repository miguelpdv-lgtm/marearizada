"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useState } from "react";
import { agrupar } from "@/lib/grupos";
import { formatCOP } from "@/lib/format";
import { IconFlecha, IconCarrito } from "@/components/ui/icons";
import type { ProductoShop } from "@/lib/catalogo-shop";
import { Cantidad, useCarrito } from "./Carrito";
import { Categorias } from "./Categorias";

type Fila = {
  id: string; grupo: string; nombre: string; descripcion: string;
  precio: string | null; meta: string; detalle?: string; reserva?: string;
  producto?: ProductoShop;
};

export function Catalogo({ filas, tienda = false }: { filas: Fila[]; tienda?: boolean }) {
  const { cesta, total, abrir } = useCarrito();
  const ruta = usePathname();
  const params = useSearchParams();
  const [busqueda, buscar] = useState("");
  const grupos = agrupar(filas, f => f.grupo);
  const inicial = tienda ? "Todos" : grupos.some(g => g.nombre === "Cortes") ? "Cortes" : grupos[0]?.nombre;
  const opciones = grupos.map(g => ({ nombre: g.nombre, cantidad: g.lista.length }));
  if (tienda || grupos.length > 1) opciones.unshift({ nombre: "Todos", cantidad: filas.length });
  const activa = opciones.find(g => g.nombre === params.get("categoria"))?.nombre ?? inicial;
  const limpiar = (v: string) => v.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const consulta = limpiar(busqueda.trim());
  const visibles = filas.filter(f => consulta ? limpiar(f.nombre + " " + f.grupo).includes(consulta) : activa === "Todos" || activa === f.grupo);
  const subtotal = filas.reduce((s,f) => s + (cesta[f.id] || 0) * (f.producto?.price ?? 0),0);

  function elegir(nombre: string) {
    buscar("");
    const nuevo = new URLSearchParams(params);
    nuevo.set("categoria", nombre);
    window.history.replaceState(null, "", ruta + "?" + nuevo.toString());
  }

  return <section id="catalogo" className="catalog" aria-label={tienda ? "Productos" : "Servicios"}>
    <div className="home-wrap catalog-head">
      <h2>{tienda ? "Productos" : "Servicios"}</h2>
      <input type="search" aria-label="Buscar en el catálogo" value={busqueda} onChange={e => buscar(e.target.value)}
        placeholder={tienda ? "Buscar producto" : "Buscar servicio"} />
    </div>
    <div className="home-wrap catalog-body">
      <Categorias grupos={opciones} activa={consulta ? "" : activa} elegir={elegir} />
      <ul className="catalog-list">
        {!visibles.length && <li role="status">No hay coincidencias. Prueba con otro nombre.</li>}
        {visibles.map(f => <li className="catalog-row" key={f.id}>
          {f.producto && <div className="catalog-thumb">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {f.producto.imageUrl ? <img src={f.producto.imageUrl} alt="" /> : f.producto.isDemo ?
              <div className={"home-product-demo-art home-product-demo-art--" + (/mascarilla/i.test(f.nombre) ? "mask" : /gel/i.test(f.nombre) ? "gel" : "cream")}>
                <div className="home-product-demo-pack"><span className="home-product-demo-cap" /><div className="home-product-demo-label"><strong>Marea<br/>Rizada</strong><small>SHOP</small></div></div>
              </div> : <IconCarrito />}
          </div>}
          <div className="catalog-info">
            <h3>{f.detalle ? <Link href={f.detalle} prefetch={false}>{f.nombre}</Link> : f.nombre}</h3>
            <small>{f.meta}</small>
            {f.descripcion && <p>{f.descripcion}</p>}
          </div>
          <div className="catalog-action">
            {f.precio && <strong>{f.producto?.compareAtPrice && f.producto.compareAtPrice > f.producto.price ? <s>{formatCOP(f.producto.compareAtPrice)}</s> : null}{f.precio}</strong>}
            {f.producto ? <Cantidad producto={f.producto} /> :
              <Link href={f.reserva!} className="catalog-book" prefetch={false} aria-label={"Reservar " + f.nombre}>Reservar <IconFlecha /></Link>}
          </div>
        </li>)}
      </ul>
    </div>
    <div className="catalog-dock"><div className="home-wrap">
      <span aria-live="polite">{tienda && total ? `${total} en el carrito · ${formatCOP(subtotal)}` : `${visibles.length} ${tienda ? "producto" : "servicio"}${visibles.length === 1 ? "" : "s"}`}</span>
      {tienda ? <button type="button" className="shop-main" onClick={abrir}>Ver carrito <IconCarrito /></button>
        : <Link className="shop-main" href={ruta.startsWith("/nails") ? "/reservar?agenda=nails" : "/reservar?agenda=salon"}>Agendar cita <IconFlecha /></Link>}
    </div></div>
  </section>;
}
