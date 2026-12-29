/**
 * Carga el catálogo real de servicios del salón (prisma/catalogo/servicios-reales.json,
 * sacado del Excel que pasó Ingrid) en la base de datos.
 *
 *   npx tsx --env-file=.env prisma/importar-servicios.ts           # solo muestra qué haría
 *   npx tsx --env-file=.env prisma/importar-servicios.ts --aplicar # lo carga
 *
 * - Crea o actualiza por `slug`: se puede repetir sin duplicar.
 * - Los servicios con duración por confirmar se cargan SIN reserva en línea
 *   (bookable=false): se pueden vender y agendar desde el panel, pero no salen
 *   en /reservar hasta que se confirme la duración (se activan desde Servicios).
 * - Desactiva los servicios de ejemplo del seed; no borra nada.
 */
import { serviciosReales } from "./catalogo/servicios";

import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();
const aplicar = process.argv.includes("--aplicar");

const DEMO = [
  "diagnostico-capilar", "corte-rizo-a-rizo", "hidratacion-profunda", "asesoria-curly", "manicura-semipermanente",
  "manicura-tradicional", "pedicura-spa", "retiro-y-nivelacion", "diseno-de-cejas", "laminado-de-cejas",
  "lifting-de-pestanas", "extensiones-de-pestanas", "depilacion-de-rostro", "depilacion-de-axilas",
];

async function main() {
  const sede = await prisma.branch.findFirst({ orderBy: { createdAt: "asc" } });
  if (!sede) throw new Error("No hay sede: corre primero el seed.");
  const categorias = new Map((await prisma.serviceCategory.findMany()).map((c) => [c.slug, c.id]));

  const orden: Record<string, number> = {};
  let nuevos = 0, actualizados = 0, sinReserva = 0;
  for (const f of serviciosReales) {
    const categoryId = categorias.get(f.categoria);
    if (!categoryId) throw new Error(`Falta la categoría ${f.categoria}`);
    const { slug } = f;
    orden[f.categoria] = (orden[f.categoria] ?? 0) + 1;
    if (!f.durationConfirmed) sinReserva++;
    const datos = {
      name: f.name, price: f.price, durationMin: f.durationMin, priceFrom: false,
      bookable: f.durationConfirmed, active: true, categoryId, branchId: sede.id, order: orden[f.categoria],
    };
    const existe = await prisma.service.findUnique({ where: { slug }, select: { id: true } });
    if (existe) actualizados++;
    else nuevos++;
    if (aplicar) {
      await prisma.service.upsert({ where: { slug }, update: datos, create: { ...datos, slug, description: "" } });
    }
  }
  if (aplicar) {
    await prisma.service.updateMany({ where: { slug: { in: DEMO } }, data: { active: false, bookable: false, featured: false } });
  }
  console.log(`${aplicar ? "Cargado" : "Simulación"}: ${nuevos} nuevos, ${actualizados} actualizados, ${sinReserva} sin reserva en línea (duración por confirmar), ${DEMO.length} de ejemplo desactivados.`);
}

main().finally(() => prisma.$disconnect());
