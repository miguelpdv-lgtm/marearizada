"use client";

import { useState } from "react";
import { IconCarrito, IconWhatsApp } from "@/components/ui/icons";

type Producto = { id: string; name: string; description: string; price: number; imageUrl: string | null; size: string | null; category: string | null; stock: number };
type ItemCarrito = { id: string; name: string; price: number; quantity: number; stock: number };

const cop = (n: number) => new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 }).format(n);
const productosDePrueba: Producto[] = [
  { id: "demo-crema-definidora", name: "Crema definidora de rizos", description: "Define y acompaña la forma natural de tus rizos.", price: 48900, imageUrl: null, size: "300 ml", category: "Definición", stock: 12 },
  { id: "demo-gel-flexible", name: "Gel de fijación flexible", description: "Fijación ligera para una definición con movimiento.", price: 36900, imageUrl: null, size: "250 ml", category: "Definición", stock: 8 },
  { id: "demo-mascarilla", name: "Mascarilla hidratante", description: "Un tratamiento de cuidado para la rutina semanal.", price: 55900, imageUrl: null, size: "350 ml", category: "Hidratación", stock: 6 },
];

function ProductMockup({ kind }: { kind: "cream" | "gel" | "mask" }) {
  return <div className={`home-product-demo-art home-product-demo-art--${kind}`} aria-hidden="true">
    <span className="home-product-demo-tag">CATÁLOGO DEMO</span>
    <div className="home-product-demo-pack"><span className="home-product-demo-cap" /><div className="home-product-demo-label"><span className="home-product-demo-wave">〰</span><strong>CUIDADO<br />RIZADO</strong><small>PRODUCTO DE PRUEBA</small></div></div>
    <span className="home-product-demo-size">FORMATO {kind === "cream" ? "300 ML" : kind === "gel" ? "250 ML" : "350 ML"}</span>
  </div>;
}

export function ShopCatalogo({ productos, whatsapp }: { productos: Producto[]; whatsapp: string }) {
  const demoMode = productos.length === 0;
  const catalogo = demoMode ? productosDePrueba : productos;
  const [items, setItems] = useState<ItemCarrito[]>([]);
  const [pedidoSimulado, setPedidoSimulado] = useState(false);
  const subtotal = items.reduce((n, item) => n + item.price * item.quantity, 0);
  const texto = ["Hola Marea Rizada Shop, quiero consultar este pedido:", ...items.map((item) => "• " + item.name + " x " + item.quantity + " — " + cop(item.price * item.quantity)), "Subtotal de referencia: " + cop(subtotal)].join("\n");
  const numero = whatsapp.replace(/\D/g, "");
  const enlace = numero ? "https://wa.me/" + numero + "?text=" + encodeURIComponent(texto) : "";

  function agregar(producto: Producto) {
    if (producto.stock < 1) return;
    setPedidoSimulado(false);
    setItems((actuales) => actuales.some((item) => item.id === producto.id)
      ? actuales.map((item) => item.id === producto.id ? { ...item, quantity: Math.min(producto.stock, item.quantity + 1) } : item)
      : [...actuales, { id: producto.id, name: producto.name, price: producto.price, quantity: 1, stock: producto.stock }]);
  }

  function cantidad(id: string, delta: number) {
    setPedidoSimulado(false);
    setItems((actuales) => actuales.flatMap((item) => item.id === id ? (item.quantity + delta < 1 ? [] : [{ ...item, quantity: Math.min(item.stock, item.quantity + delta) }]) : [item]));
  }

  return <>
    {demoMode && <p className="home-shop-demo-notice" role="note">Productos y precios ficticios para probar la tienda. No representan inventario real; el carrito se simula en esta página.</p>}
    <ul className="home-product-grid">{catalogo.map((producto, index) => <li className={`home-service home-product${demoMode ? " home-product--demo" : ""}`} key={producto.id}>
      {demoMode
        ? <ProductMockup kind={index === 0 ? "cream" : index === 1 ? "gel" : "mask"} />
        : producto.imageUrl ? <img className="home-card-photo" src={producto.imageUrl} alt={producto.name} /> : <div className="home-card-photo home-product-placeholder" aria-hidden="true" />}
      <div className="home-card-copy"><div>
        <p className="home-product-category">{demoMode ? "Producto de prueba · precio ficticio" : producto.category ?? "Cuidado capilar"}</p>
        <h3>{producto.name}</h3><p>{producto.description}</p>
        <p className="home-product-price">{cop(producto.price)}{producto.size ? " · " + producto.size : ""}{demoMode && <span className="home-product-price-note">Precio de referencia</span>}</p>
      </div><button className="home-button home-button--outline" type="button" disabled={producto.stock < 1} onClick={() => agregar(producto)}><IconCarrito className="home-button-icon" />{producto.stock > 0 ? "Añadir al carrito" : "Consultar disponibilidad"}</button></div>
    </li>)}</ul>

    {items.length > 0 && <aside className="home-cart" aria-label="Tu carrito"><h2>Tu carrito</h2><ul>{items.map((item) => <li className="flex flex-wrap items-center justify-between gap-3" key={item.id}><span>{item.name} · {cop(item.price)}</span><div className="flex items-center gap-3"><button className="home-quantity" type="button" onClick={() => cantidad(item.id, -1)} aria-label={"Quitar una unidad de " + item.name}>−</button><span>{item.quantity}</span><button className="home-quantity" type="button" onClick={() => cantidad(item.id, 1)} aria-label={"Agregar una unidad de " + item.name}>+</button></div></li>)}</ul><p className="home-product-price">Subtotal: {cop(subtotal)}</p>
      {demoMode ? <><button className="home-button home-button--foam" type="button" onClick={() => setPedidoSimulado(true)}><IconCarrito className="home-button-icon" />Simular pedido</button><p className="home-cart-help" role="status" aria-live="polite">{pedidoSimulado ? "Pedido de prueba simulado. No se envió ni se cobró nada." : "El pedido es una simulación local; no se envía ni se cobra."}</p></>
        : enlace ? <a className="home-button home-button--foam" href={enlace} target="_blank" rel="noopener noreferrer"><IconWhatsApp className="home-button-icon" />Continuar por WhatsApp</a> : <p className="home-cart-help">Escríbenos por Instagram para confirmar tu pedido.</p>}
      {!demoMode && <p className="home-cart-help">Confirmaremos disponibilidad, entrega y valor final por WhatsApp.</p>}
    </aside>}
  </>;
}
