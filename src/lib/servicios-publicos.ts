import { prisma } from "@/lib/db";

export type AgendaPublica = "SALON" | "NAILS";

export type ServicioPublico = {
  id: string;
  name: string;
  slug: string;
  tagline: string | null;
  description: string;
  longDescription: string | null;
  durationMin: number;
  price: number;
  priceFrom: boolean;
  hidePrice: boolean;
  imageUrl: string | null;
  gallery: string[];
  includes: string | null;
  idealFor: string | null;
  featured: boolean;
  order: number;
  branchId: string | null;
  category: {
    id: string;
    name: string;
    slug: string;
    description: string | null;
    order: number;
  };
};

/**
 * Carta pública que sí se puede reservar. Supabase sigue siendo la fuente de
 * verdad para nombres, precios, duración y categorías en la landing y la agenda.
 */
export async function getServiciosPublicos(agenda: AgendaPublica): Promise<ServicioPublico[]> {
  try {
    const sede = await prisma.branch.findFirst({
      where: { active: true },
      orderBy: { order: "asc" },
      select: { id: true },
    });
    const categorias = await prisma.serviceCategory.findMany({
      where: { active: true, agenda },
      orderBy: [{ order: "asc" }, { name: "asc" }],
      select: {
        id: true,
        name: true,
        slug: true,
        description: true,
        order: true,
        services: {
          where: { active: true, bookable: true },
          orderBy: [{ featured: "desc" }, { order: "asc" }, { name: "asc" }],
          select: {
            id: true,
            name: true,
            slug: true,
            tagline: true,
            description: true,
            longDescription: true,
            durationMin: true,
            price: true,
            priceFrom: true,
            hidePrice: true,
            imageUrl: true,
            gallery: true,
            includes: true,
            idealFor: true,
            featured: true,
            order: true,
            branchId: true,
          },
        },
      },
    });

    return categorias.flatMap((category) =>
      category.services
        .filter((service) => !service.branchId || !sede || service.branchId === sede.id)
        .map((service) => ({ ...service, category: {
          id: category.id,
          name: category.name,
          slug: category.slug,
          description: category.description,
          order: category.order,
        } })),
    );
  } catch {
    return [];
  }
}

export async function getServicioPublico(slug: string, agenda: AgendaPublica) {
  const servicios = await getServiciosPublicos(agenda);
  return servicios.find((servicio) => servicio.slug === slug) ?? null;
}

/** Evita exponer el texto de ejemplo que trae la semilla de desarrollo. */
export function descripcionPublica(servicio: Pick<ServicioPublico, "description" | "longDescription" | "tagline">) {
  const texto = servicio.longDescription?.trim() || servicio.description.trim();
  if (/servicio de ejemplo|reempl[aá]zalo con la descripci[oó]n real/i.test(texto)) {
    return servicio.tagline?.trim() ?? "";
  }
  return texto;
}

export function rutaServicio(servicio: Pick<ServicioPublico, "slug" | "category">, agenda: AgendaPublica) {
  return agenda === "NAILS" ? `/nails/servicios/${servicio.slug}` : `/servicios/${servicio.slug}`;
}

export function rutaReserva(servicio: Pick<ServicioPublico, "id">) {
  return `/reservar?servicio=${encodeURIComponent(servicio.id)}`;
}

export function imagenServicio(servicio: ServicioPublico, agenda: AgendaPublica, index = 0) {
  if (servicio.imageUrl) return servicio.imageUrl;
  if (agenda === "NAILS") return "/landing/unsplash/nails-detail.webp";
  const fotos = ["diagnostico", "corte", "tratamientos", "asesoria"];
  const clave = servicio.slug;
  const porSlug = clave.includes("diagnost") ? 0 : clave.includes("corte") ? 1 : clave.includes("hidrat") || clave.includes("trat") ? 2 : clave.includes("asesor") ? 3 : index % fotos.length;
  return `/landing/figma/${fotos[porSlug]}.png`;
}

export function textoPrecio(servicio: Pick<ServicioPublico, "price" | "priceFrom" | "hidePrice">) {
  if (servicio.hidePrice || servicio.price <= 0) return null;
  const precio = new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    maximumFractionDigits: 0,
  }).format(servicio.price);
  return servicio.priceFrom ? `Desde ${precio}` : precio;
}
