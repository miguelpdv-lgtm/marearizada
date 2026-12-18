import { Catalogo } from "@/components/brand/Catalogo";
import { formatCOP } from "@/lib/format";
import type { ProductoShop } from "@/lib/catalogo-shop";

export function ShopCatalogo({ productos }: { productos: ProductoShop[] }) {
  return <Catalogo tienda filas={productos.map(p => ({
    id: p.id, nombre: p.name, producto: p, descripcion: p.description, precio: formatCOP(p.price),
    grupo: p.isDemo ? p.name.split(" ")[0] : p.category || "Cuidado capilar",
    meta: [p.size, p.isDemo ? "Producto de prueba" : p.category].filter(Boolean).join(" · "),
  }))} />;
}
