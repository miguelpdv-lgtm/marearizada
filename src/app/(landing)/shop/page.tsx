import type { Metadata } from "next";

import { prisma } from "@/lib/db";
import { getAllProducts, getSettings, getShopDemoProducts } from "@/lib/site";
import { IconCarrito, IconFlecha, IconInstagram } from "@/components/ui/icons";
import { OlasDecorativas } from "@/components/brand/OlasDecorativas";

import { BrandShell } from "../BrandShell";
import { ShopCatalogo } from "./ShopCatalogo";
import "../portada.css";

export const metadata: Metadata = {
  title: "Shop",
  description: "Productos para cuidar y definir tus rizos en casa.",
};

export const dynamic = "force-dynamic";

export default async function ShopPage() {
  let liveProducts: Awaited<ReturnType<typeof getAllProducts>> = [];
  let demoProducts: Awaited<ReturnType<typeof getShopDemoProducts>> = [];
  let catalogError = false;
  let whatsapp = "";
  try {
    liveProducts = await getAllProducts();
    if (!liveProducts.length) demoProducts = await getShopDemoProducts();
  } catch { catalogError = true; }
  try {
    const settings = await getSettings();
    const branch = await prisma.branch.findFirst({ where: { active: true }, orderBy: { order: "asc" }, select: { whatsapp: true } });
    whatsapp = branch?.whatsapp || settings.get("contact.whatsapp") || "";
  } catch { /* El enlace WhatsApp aparece al configurar el contacto del salón. */ }
  const demoMode = !catalogError && liveProducts.length === 0 && demoProducts.length > 0;
  const catalogProducts = liveProducts.length ? liveProducts : demoProducts;

  return <BrandShell>
    <section className="home-brand-banner home-brand-banner--shop" aria-labelledby="shop-titulo">
      <div className="home-wrap home-brand-banner-copy">
        <p className="home-subtitle">Marea Rizada · Shop</p>
        <h1 id="shop-titulo">Tu rutina de rizos.<br />También en casa.</h1>
        <p>{liveProducts.length ? "Productos que usamos en el salón, elegidos para acompañar tus ondas, rizos y crespos." : demoMode ? "Explora el catálogo de prueba de cuidado para ondas, rizos y crespos." : "Productos de cuidado para ondas, rizos y crespos."}</p>
        <div className="home-hero-actions"><a className="home-button home-button--foam" href="#catalogo"><IconCarrito className="home-button-icon" />Ver productos</a><a className="home-family-instagram" href="https://instagram.com/marearizada_shop" target="_blank" rel="noopener noreferrer"><IconInstagram className="home-button-icon" />Instagram de Shop <IconFlecha className="home-button-icon" /></a></div>
      </div>
    </section>

    <section className="home-services home-shop-section" id="catalogo" aria-labelledby="catalogo-titulo"><OlasDecorativas tono="shop" /><div className="home-wrap">
      <p className="home-subtitle">Elige lo que acompaña tu patrón</p><h2 id="catalogo-titulo">Productos para tus rizos</h2>
      <p className="home-shop-intro">{catalogError ? "No pudimos conectar con el catálogo. Intenta de nuevo más tarde." : liveProducts.length ? "Arma tu selección y envíanos el pedido por WhatsApp. Confirmaremos disponibilidad y entrega antes de cerrar la compra." : demoMode ? "Productos y precios de prueba cargados desde la base de datos. El carrito simula el pedido; no se envía ni se cobra." : "Aún no hay productos publicados en el catálogo."}</p>
      <ShopCatalogo productos={catalogProducts.map((p) => ({ id: p.id, name: p.name, description: p.description, price: p.price, imageUrl: p.imageUrl, size: p.size, category: p.category?.name ?? null, stock: p.stock, isDemo: p.isDemo }))} whatsapp={whatsapp} demoMode={demoMode} catalogError={catalogError} />
    </div></section>

    <section className="home-shop-closer"><OlasDecorativas tono="shop" /><div className="home-wrap home-shop-closer-inner"><img src="/landing/unsplash/shop-curls.webp" alt="Rizos naturales en luz cálida" loading="lazy" /><div><p className="home-subtitle">Cuidado de salón, en casa</p><h2>¿No sabes por dónde empezar?</h2><p>En el salón te ayudamos a elegir una rutina para tu patrón.</p><a className="home-button home-button--foam" href="https://instagram.com/marea.rizada" target="_blank" rel="noopener noreferrer"><IconInstagram className="home-button-icon" />Pregunta al equipo <IconFlecha className="home-button-icon" /></a></div></div></section>
  </BrandShell>;
}
