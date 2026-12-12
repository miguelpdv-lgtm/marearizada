import type { Metadata } from "next";
import { prisma } from "@/lib/db";
import { getAllProducts, getSettings } from "@/lib/site";
import { ShopCatalogo } from "./ShopCatalogo";

export const metadata: Metadata = {
  title: "Shop | Marea Rizada",
  description: "Productos para cuidar y definir tus rizos en casa.",
};

export default async function ShopPage() {
  let liveProducts: Awaited<ReturnType<typeof getAllProducts>> = [];
  let whatsapp = "";
  try {
    liveProducts = await getAllProducts();
  } catch {
    // El catálogo visual también se puede revisar mientras se configura la tienda.
  }
  try {
    const settings = await getSettings();
    const branch = await prisma.branch.findFirst({ where: { active: true }, orderBy: { order: "asc" }, select: { whatsapp: true } });
    whatsapp = branch?.whatsapp || settings.get("contact.whatsapp") || "";
  } catch { /* Conexión pendiente. */ }

  return (
    <div className="bg-[#f3f8f7] text-[#20302e]">
      <section className="mx-auto grid min-h-[68svh] max-w-6xl items-center gap-10 px-6 py-16 md:grid-cols-2 md:px-10">
        <div>
          <p className="font-mono text-sm uppercase tracking-[.18em] text-[#ae6951]">Marea Rizada · Shop</p>
          <h1 className="mt-4 font-display text-5xl font-bold leading-[1.04] md:text-7xl">Tu rutina de rizos, en casa.</h1>
          <p className="mt-6 max-w-lg text-lg leading-8 text-[#52625f]">Productos que acompañan el cuidado de tus ondas, rizos y crespos.</p>
          <a className="mt-8 inline-flex min-h-12 items-center border border-[#217a7e] px-6 font-semibold text-[#176a6f] hover:bg-[#effbfb]" href="https://instagram.com/marearizada_shop" target="_blank" rel="noopener noreferrer">Consultar por Instagram ↗</a>
        </div>
        <img className="h-[340px] w-full rounded-[2rem] object-cover md:h-[500px]" src="/landing/figma/shop.png" alt="Productos y herramientas usados en Marea Rizada" />
      </section>

      <section className="mx-auto max-w-6xl px-6 py-16 md:px-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div><p className="font-mono text-sm uppercase tracking-[.18em] text-[#ae6951]">La rutina Marea</p><h2 className="mt-3 font-display text-4xl font-bold">Productos para tus rizos</h2></div>
          <p className="max-w-sm text-sm text-[#52625f]">Estamos preparando la compra en línea. Por ahora, consulta disponibilidad con el equipo.</p>
        </div>

        <ShopCatalogo productos={liveProducts.map((p) => ({ id: p.id, name: p.name, description: p.description, price: p.price, imageUrl: p.imageUrl, size: p.size, category: p.category?.name ?? null, stock: p.stock }))} whatsapp={whatsapp} />
      </section>

      <section className="bg-[#dff4f2] px-6 py-14 text-center">
        <h2 className="font-display text-3xl font-bold">¿Quieres elegir tu rutina?</h2>
        <p className="mx-auto mt-3 max-w-xl text-[#52625f]">Escríbenos y te orientamos según tu patrón y lo que tu pelo necesita.</p>
        <a className="mt-6 inline-flex min-h-12 items-center bg-[#176a6f] px-6 font-semibold text-white" href="https://instagram.com/marearizada_shop" target="_blank" rel="noopener noreferrer">Hablar con Marea Shop ↗</a>
      </section>
    </div>
  );
}
