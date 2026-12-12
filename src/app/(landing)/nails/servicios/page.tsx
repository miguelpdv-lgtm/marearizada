import type { Metadata } from "next";

import { ServiciosPublicos } from "@/components/brand/ServiciosPublicos";
import { BrandShell } from "../../BrandShell";
import { getServiciosPublicos } from "@/lib/servicios-publicos";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Servicios de Nails en Cartagena",
  description: "Explora los servicios disponibles de Nails, cejas, pestañas y cuidado personal en Marea Rizada.",
  alternates: { canonical: "/nails/servicios" },
};

export default async function NailsServiciosPage() {
  const servicios = await getServiciosPublicos("NAILS");
  return <BrandShell>
    <ServiciosPublicos
      servicios={servicios}
      agenda="NAILS"
      titulo="Servicios de Nails"
      descripcion="Manos, pies y cuidado personal con opciones que puedes explorar y reservar desde aquí."
    />
  </BrandShell>;
}
