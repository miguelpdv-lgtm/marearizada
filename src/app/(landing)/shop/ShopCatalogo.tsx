"use client";

import { useState } from "react";
import { IconCarrito, IconWhatsApp } from "@/components/ui/icons";

type Producto = { id: string; name: string; description: string; price: number; imageUrl: string | null; size: string | null; category: string | null; stock: number };
const cop = (n: number) => new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 }).format(n);
const muestras = [["muestra-crema", "Crema de peinar", "300 ml", "20% center"], ["muestra-gel", "Gel definidor", "250 ml", "50% center"], ["muestra-mascarilla", "Mascarilla hidratante", "350 ml", "80% center"]] as const;

export function ShopCatalogo({ productos, whatsapp }: { productos: Producto[]; whatsapp: string }) {
  const [items, setItems] = useState<{ id: string; name: string; price: number; quantity: number; stock: number; demo: boolean }[]>([]);
  const subtotal = items.reduce((n, item) => n + item.price * item.quantity, 0);
  const esPrueba = items.some((i) => i.demo);
  const texto = [esPrueba ? "PEDIDO DE PRUEBA — no procesar como compra real." : "Hola Marea Rizada Shop, quiero consultar este pedido:", ...items.map((i) => "• " + (i.demo ? "[MUESTRA] " : "") + i.name + " x " + i.quantity + " — " + cop(i.price * i.quantity)), "Subtotal de referencia: " + cop(subtotal)].join("\n");
  const numero = whatsapp.replace(/\D/g, "");
  const enlace = numero ? "https://wa.me/" + numero + "?text=" + encodeURIComponent(texto) : "";
  function agregar(p: Producto, demo = false) {
    if (p.stock < 1) return;
    setItems((old) => old.some((i) => i.id === p.id)
      ? old.map((i) => i.id === p.id ? { ...i, quantity: Math.min(p.stock, i.quantity + 1) } : i)
      : [...old, { id: p.id, name: p.name, price: p.price, quantity: 1, stock: p.stock, demo }]);
  }
  function cantidad(id: string, delta: number) {
    setItems((old) => old.flatMap((i) => i.id === id ? (i.quantity + delta < 1 ? [] : [{ ...i, quantity: Math.min(i.stock, i.quantity + delta) }]) : [i]));
  }
  return <>
    {productos.length ? <ul className="home-product-grid">{productos.map((p) => <li className="home-service home-product" key={p.id}>
      {p.imageUrl ? <img className="home-card-photo" src={p.imageUrl} alt={p.name} /> : <div className="home-card-photo home-product-placeholder" aria-hidden="true" />}
      <div className="home-card-copy"><div><p className="home-product-category">{p.category ?? "Cuidado capilar"}</p><h3>{p.name}</h3><p>{p.description}</p><p className="home-product-price">{cop(p.price)}{p.size ? " · " + p.size : ""}</p></div><button className="home-button home-button--outline" type="button" disabled={p.stock < 1} onClick={() => agregar(p)}><IconCarrito className="home-button-icon" />{p.stock > 0 ? "Agregar al carrito" : "Consultar disponibilidad"}</button></div>
    </li>)}</ul> : <p className="home-nails-empty">Aún no hay productos activos en el catálogo.</p>}
    <section className="home-samples"><p className="home-product-category">Muestras para probar el carrito · no son productos reales</p><p>Si agregas una muestra, el mensaje de WhatsApp indicará que es un pedido de prueba.</p><ul className="home-product-grid">{muestras.map(([id, name, size, crop]) => <li className="home-service home-product" key={id}><img className="home-card-photo" style={{ objectPosition: crop }} src="/landing/figma/shop.png" alt="Productos y herramientas de Marea Rizada" /><div className="home-card-copy"><div><h3>{name} · muestra</h3><p>Producto de prueba para revisar el catálogo.</p><p className="home-product-price">{size} · precio de prueba $0</p></div><button className="home-button home-button--outline" type="button" onClick={() => agregar({ id, name: name + " · muestra", description: "Producto de prueba", price: 0, imageUrl: null, size, category: "Muestra", stock: 99 }, true)}><IconCarrito className="home-button-icon" />Probar en el carrito</button></div></li>)}</ul></section>
    {items.length > 0 && <aside className="home-cart" aria-label="Tu carrito"><h2>Tu carrito</h2><ul>{items.map((i) => <li className="flex flex-wrap items-center justify-between gap-3" key={i.id}><span>{i.name} · {cop(i.price)}</span><div className="flex items-center gap-3"><button className="home-quantity" type="button" onClick={() => cantidad(i.id, -1)} aria-label={"Quitar una unidad de " + i.name}>−</button><span>{i.quantity}</span><button className="home-quantity" type="button" onClick={() => cantidad(i.id, 1)} aria-label={"Agregar una unidad de " + i.name}>+</button></div></li>)}</ul><p className="home-product-price">Subtotal de referencia: {cop(subtotal)}</p>{enlace ? <a className="home-button home-button--foam" href={enlace} target="_blank" rel="noopener noreferrer"><IconWhatsApp className="home-button-icon" />Continuar por WhatsApp</a> : <p className="home-cart-help">Escríbenos por Instagram para confirmar tu pedido.</p>}<p className="home-cart-help">Confirmaremos disponibilidad, entrega y valor final por WhatsApp.</p></aside>}
  </>;
}
