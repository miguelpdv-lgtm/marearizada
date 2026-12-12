import type { Metadata } from "next";
import Link from "next/link";

import { prisma } from "@/lib/db";
import { formatCOP } from "@/lib/format";

export const metadata: Metadata = {
  title: "Nails | Marea Rizada",
  description: "Manicura y pedicura en Marea Rizada Nails.",
};

export default async function NailsPage() {
  let servicios: { id: string; name: string; tagline: string | null; durationMin: number; price: number }[] = [];
  try {
    const categorias = await prisma.serviceCategory.findMany({
      where: { active: true, agenda: "NAILS" },
      orderBy: { order: "asc" },
      include: { services: { where: { active: true, bookable: true }, orderBy: { order: "asc" } } },
    });
    servicios = categorias.flatMap((categoria) => categoria.services);
  } catch {
    // La página mantiene su presentación aunque aún no haya conexión de datos.
  }
  const reservarNails = servicios[0] ? `/reservar?servicio=${encodeURIComponent(servicios[0].id)}` : "/reservar";

  return (
    <div className="bg-[#fffaf7] text-[#20302e]">
      <section className="mx-auto grid min-h-[68svh] max-w-6xl items-center gap-10 px-6 py-16 md:grid-cols-2 md:px-10">
        <div>
          <p className="font-mono text-sm uppercase tracking-[.18em] text-[#ae6951]">Marea Rizada · Nails</p>
          <h1 className="mt-4 font-display text-5xl font-bold leading-[1.04] md:text-7xl">Manos cuidadas, a tu ritmo.</h1>
          <p className="mt-6 max-w-lg text-lg leading-8 text-[#52625f]">Manicura y pedicura con la calma y el cuidado de Marea.</p>
          <Link className="mt-8 inline-flex min-h-12 items-center border border-[#217a7e] px-6 font-semibold text-[#176a6f] hover:bg-[#effbfb]" href={reservarNails}>Ver servicios y reservar</Link>
        </div>
        <img className="h-[340px] w-full rounded-[2rem] object-cover md:h-[500px]" src="/landing/figma/nails.png" alt="Servicio de uñas de Marea Rizada Nails" />
      </section>

      <section className="mx-auto max-w-6xl px-6 py-16 md:px-10">
        <p className="font-mono text-sm uppercase tracking-[.18em] text-[#ae6951]">Carta de servicios</p>
        <h2 className="mt-3 font-display text-4xl font-bold">Elige tu momento</h2>
        {servicios.length ? (
          <ul className="mt-8 grid gap-4 md:grid-cols-2">
            {servicios.map((servicio) => (
              <li className="flex items-start justify-between gap-4 border-t border-[#d6e4e1] py-5" key={servicio.id}>
                <div><h3 className="font-display text-2xl font-bold">{servicio.name}</h3>{servicio.tagline && <p className="mt-2 text-[#52625f]">{servicio.tagline}</p>}<p className="mt-2 text-sm text-[#52625f]">{servicio.durationMin} min aprox.</p></div>
                <strong className="whitespace-nowrap text-[#176a6f]">{formatCOP(servicio.price)}</strong>
              </li>
            ))}
          </ul>
        ) : <p className="mt-6 text-[#52625f]">Estamos preparando la carta de servicios. Escríbenos y te contamos las opciones.</p>}
        <Link className="mt-8 inline-flex min-h-12 items-center bg-[#176a6f] px-6 font-semibold text-white hover:bg-[#14595d]" href={reservarNails}>Reservar en Nails →</Link>
      </section>

      <section className="bg-[#e9f6f4] px-6 py-14 text-center">
        <h2 className="font-display text-3xl font-bold">Marea Rizada Nails</h2>
        <a className="mt-4 inline-block underline underline-offset-4" href="https://instagram.com/marea.rizada_nails" target="_blank" rel="noopener noreferrer">Ver trabajos en Instagram ↗</a>
      </section>
    </div>
  );
}
