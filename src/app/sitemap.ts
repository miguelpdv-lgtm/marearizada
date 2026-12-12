import type { MetadataRoute } from "next";

import { urlSitio } from "@/lib/site";
import { getServiciosPublicos } from "@/lib/servicios-publicos";

/**
 * Mapa público del sitio: rutas de marca y fichas activas de servicios de
 * Supabase. El panel y las pantallas con tokens de cita se excluyen en robots.ts.
 */
export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = urlSitio();
  const [rizos, nails] = await Promise.all([
    getServiciosPublicos("SALON"),
    getServiciosPublicos("NAILS"),
  ]);
  return [
    { url: `${base}/`, changeFrequency: "weekly", priority: 1 },
    { url: `${base}/servicios`, changeFrequency: "weekly", priority: 0.9 },
    ...rizos.map((service) => ({ url: `${base}/servicios/${service.slug}`, changeFrequency: "monthly" as const, priority: service.featured ? 0.85 : 0.75 })),
    { url: `${base}/nails`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${base}/nails/servicios`, changeFrequency: "weekly", priority: 0.8 },
    ...nails.map((service) => ({ url: `${base}/nails/servicios/${service.slug}`, changeFrequency: "monthly" as const, priority: service.featured ? 0.75 : 0.65 })),
    { url: `${base}/shop`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${base}/reservar`, changeFrequency: "monthly", priority: 0.9 },
    { url: `${base}/legal/terminos`, changeFrequency: "yearly", priority: 0.3 },
    { url: `${base}/legal/privacidad`, changeFrequency: "yearly", priority: 0.3 },
  ];
}
