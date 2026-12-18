import type { Metadata } from "next";

import { catalogoShop } from "@/lib/catalogo-shop";
import { IconFlecha, IconInstagram } from "@/components/ui/icons";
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
  const productos = await catalogoShop().catch(() => null);
  return <BrandShell>
    <section className="home-brand-banner home-brand-banner--shop mini-hero">
      <div className="home-wrap home-brand-banner-copy">
        <p className="home-subtitle">Marea Rizada · Shop</p>
        <h1>Tu rutina de rizos en casa</h1>
        <p>{productos?.[0]?.isDemo ? "Catálogo de prueba con precios ficticios. Puedes simular un pedido sin pagar." : "Elige los productos para tu rutina y confirma tu pedido con el equipo."}</p>
      </div>
    </section>
    {productos?.length ? <ShopCatalogo productos={productos} /> :
      <p className="home-nails-empty">{productos ? "Aún no hay productos disponibles." : "No pudimos cargar la tienda. Inténtalo más tarde."}</p>}

    <section className="home-shop-closer"><OlasDecorativas tono="shop" /><div className="home-wrap home-shop-closer-inner"><img src="/landing/unsplash/shop-curls.webp" alt="Rizos naturales en luz cálida" loading="lazy" /><div><p className="home-subtitle">Cuidado de salón, en casa</p><h2>¿No sabes por dónde empezar?</h2><p>En el salón te ayudamos a elegir una rutina para tu patrón.</p><a className="home-button home-button--foam" href="https://instagram.com/marea.rizada" target="_blank" rel="noopener noreferrer"><IconInstagram className="home-button-icon" />Pregunta al equipo <IconFlecha className="home-button-icon" /></a></div></div></section>
  </BrandShell>;
}
