"use client";

import { useState } from "react";
import { IconCarrito, IconWhatsApp } from "@/components/ui/icons";

type Producto = { id: string; name: string; description: string; price: number; imageUrl: string | null; size: string | null; category: string | null; stock: number; isDemo: boolean };
type ItemCarrito = { id: string; name: string; price: number; quantity: number; stock: number; isDemo: boolean };

const cop = (n: number) => new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 }).format(n);

function ProductMockup({ kind }: { kind: "cream" | "gel" | "mask" }) {
  return <div className={`home-product-demo-art home-product-demo-art--${kind}`} aria-hidden="true">
    <span className="home-product-demo-tag">CATÁLOGO DEMO</span>
    <div className="home-product-demo-pack"><span className="home-product-demo-cap" /><div className="home-product-demo-label"><span className="home-product-demo-wave">〰</span><strong>CUIDADO<br />RIZADO</strong><small>PRODUCTO DE PRUEBA</small></div></div>
    <span className="home-product-demo-size">FORMATO {kind === "cream" ? "300 ML" : kind === "gel" ? "250 ML" : "350 ML"}</span>
  </div>;
}

export function ShopCatalogo({ productos, whatsapp, demoMode, catalogError }: { productos: Producto[]; whatsapp: string; demoMode: boolean; catalogError: boolean }) {
  const [items, setItems] = useState<ItemCarrito[]>([]);
  const [pedidoSimulado, setPedidoSimulado] = useState(false);
  const subtotal = items.reduce((n, item) => n + item.price * item.quantity, 0);
  const texto = ["Hola Marea Rizada Shop, quiero consultar este pedido:", ...items.map((item) => "• " + item.name + " x " + item.quantity + " — " + cop(item.price * item.quantity)), "Subtotal de referencia: " + cop(subtotal)].join("\n");
  const numero = whatsapp.replace(/\D/g, "");
  const enlace = numero ? "https://wa.me/" + numero + "?text=" + encodeURIComponent(texto) : "";

  function agregar(producto: Producto) {
    const stockCarrito = demoMode ? 99 : producto.stock;
    if (stockCarrito < 1) return;
    setPedidoSimulado(false);
    setItems((actuales) => actuales.some((item) => item.id === producto.id)
      ? actuales.map((item) => item.id === producto.id ? { ...item, quantity: Math.min(stockCarrito, item.quantity + 1) } : item)
      : [...actuales, { id: producto.id, name: producto.name, price: producto.price, quantity: 1, stock: stockCarrito, isDemo: demoMode }]);
  }

  function cantidad(id: string, delta: number) {
    setPedidoSimulado(false);
    setItems((actuales) => actuales.flatMap((item) => item.id === id ? (item.quantity + delta < 1 ? [] : [{ ...item, quantity: Math.min(item.stock, item.quantity + delta) }]) : [item]));
  }

  return <>
    {catalogError ? <p className="home-nails-empty" role="status">No fue posible leer los productos de Supabase. El catálogo se volverá a cargar al actualizar la página.</p> : productos.length === 0 ? <p className="home-nails-empty">Aún no hay productos activos. El equipo puede agregarlos desde el panel de productos.</p> : <ul className="home-product-grid">{productos.map((producto, index) => <li className={`home-service home-product${producto.isDemo ? " home-product--demo" : ""}`} key={producto.id}>
      {demoMode
        ? <ProductMockup kind={index === 0 ? "cream" : index === 1 ? "gel" : "mask"} />
        : producto.imageUrl ? <img className="home-card-photo" src={producto.imageUrl} alt={producto.name} /> : <div className="home-card-photo home-product-placeholder" aria-hidden="true" />}
      <div className="home-card-copy"><div>
        <p className="home-product-category">{producto.isDemo ? "Producto de prueba · precio ficticio" : producto.category ?? "Cuidado capilar"}</p>
        <h3>{producto.name}</h3><p>{producto.description}</p>
        <p className="home-product-price">{cop(producto.price)}{producto.size ? " · " + producto.size : ""}{producto.isDemo && <span className="home-product-price-note">Precio de referencia</span>}</p>
      </div><button className="home-button home-button--outline" type="button" disabled={!demoMode && producto.stock < 1} onClick={() => agregar(producto)}><IconCarrito className="home-button-icon" />{demoMode || producto.stock > 0 ? "Añadir al carrito" : "Consultar disponibilidad"}</button></div>
    </li>)}</ul>}

    {items.length > 0 && <aside className="home-cart" aria-label="Tu carrito"><h2>Tu carrito</h2><ul>{items.map((item) => <li className="flex flex-wrap items-center justify-between gap-3" key={item.id}><span>{item.isDemo ? "Producto de prueba · " : ""}{item.name} · {cop(item.price)}</span><div className="flex items-center gap-3"><button className="home-quantity" type="button" onClick={() => cantidad(item.id, -1)} aria-label={"Quitar una unidad de " + item.name}>−</button><span>{item.quantity}</span><button className="home-quantity" type="button" onClick={() => cantidad(item.id, 1)} aria-label={"Agregar una unidad de " + item.name}>+</button></div></li>)}</ul><p className="home-product-price">Subtotal: {cop(subtotal)}</p>
      {demoMode ? <><button className="home-button home-button--foam" type="button" onClick={() => setPedidoSimulado(true)}><IconCarrito className="home-button-icon" />Simular pedido</button><p className="home-cart-help" role="status" aria-live="polite">{pedidoSimulado ? "Pedido de prueba simulado. No se envió ni se cobró nada." : "El pedido es una simulación local; no se envía ni se cobra."}</p></>
        : enlace ? <a className="home-button home-button--foam" href={enlace} target="_blank" rel="noopener noreferrer"><IconWhatsApp className="home-button-icon" />Continuar por WhatsApp</a> : <p className="home-cart-help">Escríbenos por Instagram para confirmar tu pedido.</p>}
      {!demoMode && <p className="home-cart-help">Confirmaremos disponibilidad, entrega y valor final por WhatsApp.</p>}
    </aside>}
  </>;
}
