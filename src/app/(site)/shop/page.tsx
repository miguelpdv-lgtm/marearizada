import type { Metadata } from "next";
import Link from "next/link";

import { getAllProducts } from "@/lib/site";
import { formatCOP } from "@/lib/format";

export const metadata: Metadata = {
  title: "Shop | Marea Rizada",
  description: "Productos para cuidar y definir tus rizos en casa.",
};

const muestras = [
  { name: "Crema de peinar · muestra", description: "Producto de prueba para revisar el catálogo.", price: 0, size: "300 ml", crop: "20% center" },
  { name: "Gel definidor · muestra", description: "Producto de prueba para revisar el catálogo.", price: 0, size: "250 ml", crop: "50% center" },
  { name: "Mascarilla hidratante · muestra", description: "Producto de prueba para revisar el catálogo.", price: 0, size: "350 ml", crop: "80% center" },
];

export default async function ShopPage() {
  let liveProducts: Awaited<ReturnType<typeof getAllProducts>> = [];
  try {
    liveProducts = await getAllProducts();
  } catch {
    // El catálogo visual también se puede revisar mientras se configura la tienda.
  }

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

        {liveProducts.length > 0 && (
          <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {liveProducts.map((product) => (
              <li className="overflow-hidden rounded-2xl border border-[#d6e4e1] bg-white" key={product.id}>
                {product.imageUrl ? <img className="h-64 w-full object-cover" src={product.imageUrl} alt={product.name} /> : <div className="h-64 bg-[#e3f2ef]" aria-hidden="true" />}
                <div className="p-5"><p className="text-xs uppercase tracking-widest text-[#ae6951]">{product.category?.name ?? "Cuidado capilar"}</p><h3 className="mt-2 font-display text-2xl font-bold">{product.name}</h3><p className="mt-2 line-clamp-3 text-sm text-[#52625f]">{product.description}</p><p className="mt-4 font-semibold text-[#176a6f]">{formatCOP(product.price)}{product.size ? ` · ${product.size}` : ""}</p></div>
              </li>
            ))}
          </ul>
        )}

        <div className="mt-10 border-t border-[#d6e4e1] pt-8">
          <p className="font-mono text-xs uppercase tracking-widest text-[#ae6951]">Muestras de diseño · no disponibles para compra</p>
          <ul className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {muestras.map((producto) => (
              <li className="overflow-hidden rounded-2xl border border-dashed border-[#94c9c5] bg-white" key={producto.name}>
                <div className="relative h-56 overflow-hidden bg-[#e3f2ef]"><img className="h-full w-full object-cover" style={{ objectPosition: producto.crop }} src="/landing/figma/shop.png" alt="Imagen de referencia para la tarjeta de muestra" /><span className="absolute left-3 top-3 bg-white/95 px-3 py-1 text-xs font-semibold text-[#176a6f]">Muestra</span></div>
                <div className="p-5"><h3 className="font-display text-xl font-bold">{producto.name}</h3><p className="mt-2 text-sm text-[#52625f]">{producto.description}</p><p className="mt-4 font-semibold text-[#176a6f]">{producto.size} · precio por definir</p></div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="bg-[#dff4f2] px-6 py-14 text-center">
        <h2 className="font-display text-3xl font-bold">¿Quieres elegir tu rutina?</h2>
        <p className="mx-auto mt-3 max-w-xl text-[#52625f]">Escríbenos y te orientamos según tu patrón y lo que tu pelo necesita.</p>
        <a className="mt-6 inline-flex min-h-12 items-center bg-[#176a6f] px-6 font-semibold text-white" href="https://instagram.com/marearizada_shop" target="_blank" rel="noopener noreferrer">Hablar con Marea Shop ↗</a>
      </section>
    </div>
  );
}
