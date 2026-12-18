import type { Metadata } from "next";
import { ServiciosPublicos } from "@/components/brand/ServiciosPublicos";

import { getServiciosPublicos } from "@/lib/servicios-publicos";
import { IconFlecha, IconInstagram } from "@/components/ui/icons";
import { OlasDecorativas } from "@/components/brand/OlasDecorativas";

import { BrandShell } from "../BrandShell";
import "../portada.css";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Nails",
  description: "Manicura y pedicura en Marea Rizada Nails.",
};

export default async function NailsPage() {
  const servicios = await getServiciosPublicos("NAILS");
  return <BrandShell>
    <ServiciosPublicos servicios={servicios} agenda="NAILS" titulo="Manos y pies a tu estilo"
      descripcion="Explora técnicas, diseños y tiempos para tu próxima visita." />
    <section className="home-nails-note"><OlasDecorativas tono="nails" /><div className="home-wrap"><img src="/landing/unsplash/nails-detail.webp" alt="Manos con manicura en tonos rosados" loading="lazy" /><div><p className="home-subtitle">Marea Rizada Nails</p><h2>Cuidado que se nota, calma que se siente.</h2><a className="home-family-instagram" href="https://instagram.com/marea.rizada_nails" target="_blank" rel="noopener noreferrer"><IconInstagram className="home-button-icon" />Ver trabajos en Instagram <IconFlecha className="home-button-icon" /></a></div></div></section>
  </BrandShell>;
}
