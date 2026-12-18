"use client";

import Link from "next/link";
import { createContext, useContext, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { IconCarrito } from "@/components/ui/icons";
import { revisarCarrito, type ProductoShop } from "@/lib/catalogo-shop";
import { formatCOP, whatsappLink } from "@/lib/format";
import { lockBodyScroll, unlockBodyScroll } from "@/lib/scroll-lock";
import "./carrito.css";

type Cesta = Record<string, number>;
const clave = "marea:shop:1";
const Contexto = createContext<{
  cesta: Cesta; total: number; abrir: () => void;
  cambiar: (p: ProductoShop, cantidad: number) => void;
} | null>(null);

export function useCarrito() {
  const valor = useContext(Contexto);
  if (!valor) throw new Error("Falta el proveedor de carrito");
  return valor;
}

function leer(): Cesta {
  try {
    const datos = JSON.parse(localStorage.getItem(clave) || "{}");
    const cesta: Cesta = {};
    for (const [id, n] of Object.entries(datos)) {
      if (typeof n === "number" && Number.isSafeInteger(n) && n > 0) cesta[id] = n;
    }
    return cesta;
  } catch { return {}; }
}

export function BotonCarrito() {
  const { total, abrir } = useCarrito();
  return <button type="button" className="shop-bag" onClick={abrir} aria-label={`Abrir carrito, ${total} productos`} aria-haspopup="dialog">
    <IconCarrito />{total > 0 && <span>{total}</span>}
  </button>;
}

export function Carrito({ children }: { children: React.ReactNode }) {
  const [cesta, setCesta] = useState<Cesta>({});
  const [abierto, mostrar] = useState(false);
  const [datos, guardar] = useState<Awaited<ReturnType<typeof revisarCarrito>> | null>(null);
  const [aviso, avisar] = useState("");
  const [error, fallo] = useState(false);
  const [simulado, simular] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const ruta = usePathname();

  useEffect(() => {
    setCesta(leer());
    function actualizar(e: StorageEvent) {
      if (e.key === clave || e.key === null) { setCesta(leer()); mostrar(false); }
    }
    window.addEventListener("storage", actualizar);
    return () => window.removeEventListener("storage", actualizar);
  }, []);
  useEffect(() => { mostrar(false); }, [ruta]);

  function actualizar(nueva: Cesta) {
    setCesta(nueva);
    simular(false);
    try { localStorage.setItem(clave, JSON.stringify(nueva)); } catch { /* Sigue disponible en memoria. */ }
  }
  function cambiar(p: ProductoShop, cantidad: number) {
    const nueva = { ...cesta };
    if (cantidad > 0 && p.stock > 0) nueva[p.id] = Math.min(cantidad, p.stock);
    else delete nueva[p.id];
    actualizar(nueva);
  }

  useEffect(() => {
    if (!abierto) return;
    const modal = dialog.current!;
    modal.showModal();
    lockBodyScroll();
    let vigente = true;
    if (Object.keys(cesta).length) {
      revisarCarrito().then(res => {
        if (!vigente) return;
        const ajustada: Cesta = {};
        for (const p of res.productos) {
          if (cesta[p.id] && p.stock > 0) ajustada[p.id] = Math.min(cesta[p.id], p.stock);
        }
        if (Object.keys(cesta).some(id => cesta[id] !== ajustada[id])) {
          avisar("Ajustamos el carrito según la disponibilidad actual.");
          actualizar(ajustada);
        }
        guardar(res);
      }).catch(() => { if (vigente) fallo(true); });
    }
    return () => { vigente = false; modal.close(); unlockBodyScroll(); };
    // Validar una vez al abrir, sin repetir la consulta con cada pulsación.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [abierto]);

  const total = Object.values(cesta).reduce((a,b) => a + b, 0);
  const items = datos?.productos.filter(p => cesta[p.id]) ?? [];
  const subtotal = items.reduce((s,p) => s + p.price * cesta[p.id], 0);
  const mensaje = ["Hola Marea Rizada, quiero consultar este pedido:",
    ...items.map(p => `${cesta[p.id]} × ${p.name} ${p.size ?? ""} · ${formatCOP(cesta[p.id] * p.price)}`),
    "Subtotal de referencia: " + formatCOP(subtotal)].join("\n");
  const enlace = whatsappLink(datos?.whatsapp, mensaje);
  function abrir() {
    guardar(null); fallo(false); avisar(""); simular(false); mostrar(true);
  }
  return <Contexto.Provider value={{ cesta, cambiar, total, abrir }}>
    {children}
    <dialog ref={dialog} className="shop-drawer" aria-labelledby="bolsa-titulo"
      onCancel={() => mostrar(false)} onClick={e => { if (e.target === e.currentTarget) mostrar(false); }}>
      <div className="shop-drawer-body">
        <header><h2 id="bolsa-titulo">Tu carrito ({total})</h2><button type="button" aria-label="Cerrar carrito" onClick={() => mostrar(false)}>×</button></header>
        <div className="shop-lines">
          {aviso && <p role="status">{aviso}</p>}
          {!total ? <div className="shop-empty"><IconCarrito /><b>Tu carrito está vacío</b>
            <Link className="shop-main" href="/shop#catalogo" onClick={() => mostrar(false)}>Ver productos</Link></div>
          : error ? <p role="alert">No pudimos verificar los productos. Cierra el carrito y vuelve a intentarlo.</p>
          : !datos ? <p role="status">Consultando precios y disponibilidad…</p>
          : items.map(p => <article key={p.id}>
            <b>{p.name}</b><strong>{formatCOP(p.price * cesta[p.id])}</strong>
            <small>{p.size && p.size + " · "}{formatCOP(p.price)} por unidad</small>
            <Cantidad producto={p} />
            <button type="button" className="shop-remove" onClick={() => cambiar(p, 0)}>Eliminar</button>
          </article>)}
        </div>
        {items.length > 0 && <footer>
          <div aria-live="polite"><b>Subtotal</b><strong>{formatCOP(subtotal)}</strong></div>
          {items[0].isDemo ? <>
            <p role="status">{simulado ? "Simulación completada. No se envió ni cobró nada." : "Catálogo de prueba. Los precios son ficticios."}</p>
            <button className="shop-main" onClick={() => simular(true)} disabled={simulado}>Simular pedido</button>
          </> : <>
            <p>El equipo confirma existencias, entrega y valor final antes del pago.</p>
            <a className="shop-main" href={enlace || "https://instagram.com/marearizada_shop"} target="_blank" rel="noopener noreferrer">{enlace ? "Continuar por WhatsApp" : "Consultar por Instagram"}</a>
          </>}
          <Link href="/shop#catalogo" onClick={() => mostrar(false)}>Seguir comprando</Link>
        </footer>}
      </div>
    </dialog>
  </Contexto.Provider>;
}

export function Cantidad({ producto: p }: { producto: ProductoShop }) {
  const { cesta, cambiar } = useCarrito();
  const n = cesta[p.id] ?? 0;
  return n ? <div className="shop-stepper">
    <button type="button" aria-label={"Quitar una unidad de " + p.name} onClick={() => cambiar(p,n-1)}>−</button>
    <output>{n}</output>
    <button type="button" disabled={n >= p.stock} aria-label={"Añadir una unidad de " + p.name} onClick={() => cambiar(p,n+1)}>+</button>
  </div> : <button type="button" className="shop-add" disabled={p.stock < 1} onClick={() => cambiar(p,1)}>
    {p.stock > 0 ? <><IconCarrito />Añadir</> : "Agotado"}
  </button>;
}
