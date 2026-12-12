"use client";

import { useState } from "react";

type Producto = { id: string; name: string; description: string; price: number; imageUrl: string | null; size: string | null; category: string | null; stock: number };
const cop = (n: number) => new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 }).format(n);

export function ShopCatalogo({ productos, whatsapp }: { productos: Producto[]; whatsapp: string }) {
  const [items, setItems] = useState<{ id: string; name: string; price: number; quantity: number; stock: number }[]>([]);
  const subtotal = items.reduce((n, item) => n + item.price * item.quantity, 0);
  const texto = ["Hola Marea Rizada Shop, quiero consultar este pedido:", ...items.map((i) => "• " + i.name + " x " + i.quantity + " — " + cop(i.price * i.quantity)), "Subtotal de referencia: " + cop(subtotal)].join("\n");
  const numero = whatsapp.replace(/\D/g, "");
  const enlace = numero ? "https://wa.me/" + numero + "?text=" + encodeURIComponent(texto) : "";
  function agregar(p: Producto) {
    if (p.stock < 1) return;
    setItems((old) => old.some((i) => i.id === p.id)
      ? old.map((i) => i.id === p.id ? { ...i, quantity: Math.min(p.stock, i.quantity + 1) } : i)
      : [...old, { id: p.id, name: p.name, price: p.price, quantity: 1, stock: p.stock }]);
  }
  function cantidad(id: string, delta: number) {
    setItems((old) => old.flatMap((i) => i.id === id ? (i.quantity + delta < 1 ? [] : [{ ...i, quantity: Math.min(i.stock, i.quantity + delta) }]) : [i]));
  }
  return <>
    {productos.length ? <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{productos.map((p) => <li className="overflow-hidden rounded-2xl border border-[#d6e4e1] bg-white" key={p.id}>
      {p.imageUrl ? <img className="h-64 w-full object-cover" src={p.imageUrl} alt={p.name} /> : <div className="h-64 bg-[#e3f2ef]" />}
      <div className="p-5"><p className="text-xs uppercase tracking-widest text-[#ae6951]">{p.category ?? "Cuidado capilar"}</p><h3 className="mt-2 font-display text-2xl font-bold">{p.name}</h3><p className="mt-2 text-sm text-[#52625f]">{p.description}</p><p className="mt-4 font-semibold text-[#176a6f]">{cop(p.price)}{p.size ? " · " + p.size : ""}</p><button className="mt-4 min-h-11 w-full bg-[#176a6f] px-4 font-semibold text-white disabled:bg-[#a7bfbd]" type="button" disabled={p.stock < 1} onClick={() => agregar(p)}>{p.stock > 0 ? "Agregar al carrito" : "Consultar disponibilidad"}</button></div>
    </li>)}</ul> : <p className="mt-8 rounded-xl bg-white p-6 text-[#52625f]">Aún no hay productos activos en el catálogo.</p>}
    <section className="mt-10 border-t border-[#d6e4e1] pt-8"><p className="font-mono text-xs uppercase tracking-widest text-[#ae6951]">Muestras de diseño · no disponibles para compra</p><ul className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{[["Crema de peinar", "300 ml"], ["Gel definidor", "250 ml"], ["Mascarilla hidratante", "350 ml"]].map(([name, size]) => <li className="overflow-hidden rounded-2xl border border-dashed border-[#94c9c5] bg-white" key={name}><img className="h-56 w-full object-cover" src="/landing/figma/shop.png" alt="Productos y herramientas de Marea Rizada" /><div className="p-5"><h3 className="font-display text-xl font-bold">{name} · muestra</h3><p className="mt-2 text-sm text-[#52625f]">Producto de prueba para revisar el catálogo.</p><p className="mt-4 font-semibold text-[#176a6f]">{size} · precio por definir</p></div></li>)}</ul></section>
    {items.length > 0 && <aside className="mt-12 rounded-2xl bg-[#e0f3f1] p-6" aria-label="Tu carrito"><h2 className="font-display text-3xl font-bold">Tu carrito</h2><ul className="mt-4 divide-y divide-[#c1dfdc]">{items.map((i) => <li className="flex flex-wrap items-center justify-between gap-3 py-3" key={i.id}><span>{i.name} · {cop(i.price)}</span><div className="flex items-center gap-3"><button className="size-10 border border-[#176a6f]" type="button" onClick={() => cantidad(i.id, -1)} aria-label={"Quitar una unidad de " + i.name}>−</button><span>{i.quantity}</span><button className="size-10 border border-[#176a6f]" type="button" onClick={() => cantidad(i.id, 1)} aria-label={"Agregar una unidad de " + i.name}>+</button></div></li>)}</ul><p className="mt-4 font-semibold">Subtotal de referencia: {cop(subtotal)}</p>{enlace ? <a className="mt-5 inline-flex min-h-12 items-center bg-[#176a6f] px-6 font-semibold text-white" href={enlace} target="_blank" rel="noopener noreferrer">Continuar por WhatsApp ↗</a> : <p className="mt-5 text-sm">Escríbenos por Instagram para confirmar tu pedido.</p>}<p className="mt-3 text-xs text-[#52625f]">Confirmaremos disponibilidad, entrega y valor final por WhatsApp.</p></aside>}
  </>;
}
