import type { CSSProperties } from "react";
import { BotonCarrito } from "@/components/brand/Carrito";
import Link from "next/link";

import { MenuMovil, MovimientoMarea } from "./interacciones";
import { IconReservas } from "@/components/ui/icons";
import "./portada.css";

const assets = "/landing/figma/";
const nav = [["Servicios", "/servicios"], ["Nails", "/nails"], ["Shop", "/shop"]] as const;
const capas = [
  ["b064e9f24d3d52ca.svg", "2109b8f065df09e8.svg", "24d8ef8e9a9ff5d8.svg", "3fef00c13424fca3.svg"],
  ["072dcf49a2bd929a.svg", "83cb1f0a2c0c851d.svg", "cfd4a488e6d529bd.svg", "aef6405c5357c569.svg"],
  ["d66aeab25efc5edb.svg", "17926fc6ec3b1ba7.svg", "607d332162630043.svg", "7eef9cdc7755ea31.svg"],
] as const;

export function Olas({ lugar }: { lugar: "portada" | "pie" }) {
  return <div className={"home-waves home-waves--" + lugar} aria-hidden="true">{capas.map(([agua, espuma, aguaMovil, espumaMovil]) => <div className="home-wave" key={agua} style={{
    "--agua-escritorio": `url(${assets}${agua})`, "--espuma-escritorio": `url(${assets}${espuma})`,
    "--agua-movil": `url(${assets}${aguaMovil})`, "--espuma-movil": `url(${assets}${espumaMovil})`,
  } as CSSProperties} />)}</div>;
}

function Marca() {
  return <span className="home-mark" aria-hidden="true"><span><img src={assets + "1e1e4b4c5c71ff91.svg"} alt="" /></span></span>;
}

export function BrandShell({ children }: { children: React.ReactNode }) {
  return <div className="marea-home">
    <MovimientoMarea intro={false} />
    <header className="home-header"><div className="home-wrap home-nav">
      <Link className="home-brand" href="/" aria-label="Marea Rizada, inicio"><Marca /><span>Marea <br />Rizada.</span></Link>
      <nav className="home-navlinks" aria-label="Navegación principal">{nav.map(([name, href]) => <Link key={href} href={href}>{name}</Link>)}</nav>
      <div className="home-nav-actions"><Link className="home-button home-button--outline" href="/reservar"><IconReservas className="home-button-icon" />Agendar cita</Link><BotonCarrito /><MenuMovil enlaces={nav} /></div>
    </div></header>
    <main id="contenido">{children}</main>
    <footer className="home-footer"><Olas lugar="pie" /><div className="home-footer-body"><div><p>© {new Date().getFullYear()} Marea Rizada · Expertos en salud capilar</p><nav aria-label="Enlaces del pie de página">
      <span><a href="https://instagram.com/marea.rizada" target="_blank" rel="noopener noreferrer">Instagram</a><Link href="/shop">Shop</Link><Link href="/nails">Nails</Link></span>
      <span><Link href="/reservar">Agendar cita</Link><Link href="/legal/terminos">Términos</Link><Link href="/legal/privacidad">Datos personales</Link></span>
    </nav></div></div></footer>
  </div>;
}
