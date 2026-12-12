import type { Metadata } from "next";

import { ServiciosPublicos } from "@/components/brand/ServiciosPublicos";
import { BrandShell } from "../BrandShell";
import { getServiciosPublicos } from "@/lib/servicios-publicos";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Servicios para rizos en Cartagena",
  description: "Conoce los servicios de salud capilar, diagnóstico, corte y cuidado para ondas, rizos y crespos en Marea Rizada.",
  alternates: { canonical: "/servicios" },
};

export default async function ServiciosPage() {
  const servicios = await getServiciosPublicos("SALON");
  return <BrandShell>
    <ServiciosPublicos
      servicios={servicios}
      agenda="SALON"
      titulo="Servicios para tus rizos"
      descripcion="Cada cita empieza por entender tu cabello. Explora las opciones disponibles y elige la que acompaña mejor tu rutina."
    />
  </BrandShell>;
}
