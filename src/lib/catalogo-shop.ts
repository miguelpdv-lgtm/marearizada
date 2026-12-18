"use server";

import { prisma } from "@/lib/db";
import { getAllProducts, getSettings, getShopDemoProducts } from "@/lib/site";

export async function catalogoShop() {
  const activos = await getAllProducts();
  const productos = activos.length ? activos : await getShopDemoProducts();
  return productos.map(p => ({
    id: p.id, name: p.name, price: p.price, compareAtPrice: p.compareAtPrice,
    description: p.description, imageUrl: p.imageUrl, size: p.size,
    category: p.category?.name, stock: p.isDemo ? 99 : p.stock, isDemo: p.isDemo,
  }));
}

export async function revisarCarrito() {
  const [productos, sede, ajustes] = await Promise.all([
    catalogoShop(),
    prisma.branch.findFirst({ where: { active: true }, orderBy: { order: "asc" }, select: { whatsapp: true } }),
    getSettings(),
  ]);
  return { productos, whatsapp: sede?.whatsapp || ajustes.get("contact.whatsapp") };
}

export type ProductoShop = Awaited<ReturnType<typeof catalogoShop>>[number];
