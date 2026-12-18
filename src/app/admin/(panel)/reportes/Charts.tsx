"use client";

import { useState } from "react";
import { formatCOP } from "@/lib/format";

type Dia = { fecha: string; reservas: number; ingresos: number };
const meses = ["Ene","Feb","Mar","Abr","May","Jun","Jul","Ago","Sep","Oct","Nov","Dic"];

function agrupar(datos: Dia[]) {
  const grupos = new Map<string, Dia>();
  for (const dia of datos) {
    const [, mes, fecha] = dia.fecha.split("-");
    const nombre = datos.length > 31 ? meses[Number(mes) - 1] : fecha + " " + meses[Number(mes) - 1].toLowerCase();
    const item = grupos.get(nombre) ?? { fecha: nombre, reservas: 0, ingresos: 0 };
    item.reservas += dia.reservas;
    item.ingresos += dia.ingresos;
    grupos.set(nombre, item);
  }
  return [...grupos.values()];
}

export function Actividad({ datos }: { datos: Dia[] }) {
  const [campo, elegir] = useState<"reservas" | "ingresos">("reservas");
  const [seleccion, marcar] = useState<number | null>(null);
  const grupos = agrupar(datos);
  const max = Math.max(0, ...grupos.map(d => d[campo]));
  const indice = seleccion ?? grupos.findIndex(d => d[campo] === max);
  const valor = (d: Dia) => campo === "reservas" ? `${d.reservas} ${d.reservas === 1 ? "reserva" : "reservas"}` : formatCOP(d.ingresos);
  const paso = Math.ceil(grupos.length / 6);

  return (
    <section className="admin-card min-w-0 p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-xl text-ink">Actividad {datos.length > 31 ? "mensual" : "diaria"}</h2>
        <div className="flex rounded-xl bg-[#edf6f5] p-1">
          {(["reservas", "ingresos"] as const).map(key => (
            <button key={key} type="button" aria-pressed={campo === key}
              onClick={() => { elegir(key); marcar(null); }}
              className="min-h-9 rounded-lg px-3 text-sm font-semibold text-[#275358] aria-pressed:bg-white aria-pressed:shadow-sm">
              {key === "reservas" ? "Reservas" : "Ingresos"}
            </button>
          ))}
        </div>
      </div>
      {max === 0 ? (
        <p className="mt-5 rounded-xl bg-[#f2f8f7] px-5 py-8 text-center text-sm text-muted">
          {campo === "reservas" ? "No hay reservas en este período." : "No hay ingresos de citas atendidas en este período."}
        </p>
      ) : (
        <>
          <p aria-live="polite" className="my-5 text-sm text-muted">
            {seleccion === null && grupos.length > 1 && "Máximo · "}
            {grupos[indice].fecha} · <strong className="text-ink">{valor(grupos[indice])}</strong>
          </p>
          {grupos.length > 1 && <div className="mr-report-bars">
            {grupos.map((d, i) => (
              <button type="button" key={d.fecha} aria-label={d.fecha + ", " + valor(d)}
                onFocus={() => marcar(i)} onClick={() => marcar(i)} onPointerEnter={() => marcar(i)}
                aria-pressed={indice === i}>
                <span style={{ height: d[campo] ? `max(3px, ${100 * d[campo] / max}%)` : 0 }} />
                {i % paso === 0 && <small>{grupos.length > 12 ? d.fecha.slice(0,2) : d.fecha.split(" ")[0]}</small>}
              </button>
            ))}
          </div>}
        </>
      )}
      <p className="mt-4 text-xs text-muted">{campo === "reservas" ? "Incluye todos los estados de la agenda." : "Solo citas atendidas y sus adicionales."}</p>
    </section>
  );
}
