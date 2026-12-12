import type { Metadata } from "next";

import { prisma } from "@/lib/db";
import { getAllProducts, getSettings } from "@/lib/site";

import { BrandShell, Olas } from "../BrandShell";
import { ShopCatalogo } from "./ShopCatalogo";
import "../portada.css";

export const metadata: Metadata = {
  title: "Shop",
  description: "Productos para cuidar y definir tus rizos en casa.",
};

export default async function ShopPage() {
  let liveProducts: Awaited<ReturnType<typeof getAllProducts>> = [];
  let whatsapp = "";
  try { liveProducts = await getAllProducts(); } catch { /* Permite revisar las muestras sin base local. */ }
  try {
    const settings = await getSettings();
    const branch = await prisma.branch.findFirst({ where: { active: true }, orderBy: { order: "asc" }, select: { whatsapp: true } });
    whatsapp = branch?.whatsapp || settings.get("contact.whatsapp") || "";
  } catch { /* El enlace WhatsApp aparece al configurar el contacto del salón. */ }

  return <BrandShell>
    <section className="home-hero home-secondary-hero home-secondary-hero--shop" aria-labelledby="shop-titulo">
      <img className="home-facade" src="/landing/figma/shop.png" alt="Productos y herramientas que acompañan el cuidado de los rizos" fetchPriority="high" />
      <div className="home-wrap home-hero-content"><p className="home-subhero-kicker">Marea Rizada · Shop</p>
        <h1 id="shop-titulo">Tu rutina de rizos.<br />También en casa.</h1>
        <p>Productos que usamos en el salón, elegidos para acompañar tus ondas, rizos y crespos.</p>
        <div className="home-hero-actions"><a className="home-button home-button--foam" href="#catalogo">Ver productos</a><a className="home-button home-button--shop" href="https://instagram.com/marearizada_shop" target="_blank" rel="noopener noreferrer">Instagram de Shop ↗</a></div>
      </div><Olas lugar="portada" />
    </section>

    <section className="home-services home-shop-section" id="catalogo" aria-labelledby="catalogo-titulo"><div className="home-wrap">
      <p className="home-subtitle">La rutina Marea</p><h2 id="catalogo-titulo">Productos para tus rizos</h2>
      <p className="home-shop-intro">Arma tu selección y envíanos el pedido por WhatsApp. Confirmaremos disponibilidad y entrega antes de cerrar la compra.</p>
      <ShopCatalogo productos={liveProducts.map((p) => ({ id: p.id, name: p.name, description: p.description, price: p.price, imageUrl: p.imageUrl, size: p.size, category: p.category?.name ?? null, stock: p.stock }))} whatsapp={whatsapp} />
    </div></section>

    <section className="home-shop-closer"><div className="home-wrap"><h2>¿No sabes por dónde empezar?</h2><p>En el salón te ayudamos a elegir una rutina para tu patrón.</p><a className="home-button home-button--foam" href="https://instagram.com/marea.rizada" target="_blank" rel="noopener noreferrer">Pregunta al equipo ↗</a></div></section>
  </BrandShell>;
}
