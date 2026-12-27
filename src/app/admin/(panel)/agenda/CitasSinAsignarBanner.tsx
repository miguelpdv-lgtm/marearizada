"use client";

import { useState } from "react";

import { Badge } from "@/components/admin/ui";
import { CitaDetalle, type CitaEditable } from "./CitaDetalle";
import { ETIQUETA, TONO } from "./estado";
import type { Lookups } from "./ReservaForm";

const aHora = (min: number) =>
  `${String(Math.floor(min / 60)).padStart(2, "0")}:${String(min % 60).padStart(2, "0")}`;

/**
 * Muestra citas del día sin profesional asignada, que no caben en una columna
 * de la vista por profesionales pero sí cuentan en el resumen superior.
 */
export function CitasSinAsignarBanner({
  citas,
  lookups,
}: {
  citas: CitaEditable[];
  lookups: Lookups;
}) {
  const [citaAbierta, setCitaAbierta] = useState<CitaEditable | null>(null);

  if (citas.length === 0) return null;

  return (
    <>
      <div className="mb-4 rounded-[6px] border-[1.5px] border-dashed border-[#cdaa9c] bg-[#f7ece7] px-5 py-4">
        <p className="text-sm font-semibold text-terra-deep">
          {citas.length === 1
            ? "1 cita sin profesional asignada"
            : `${citas.length} citas sin profesional asignada`}
        </p>
        <p className="mt-0.5 text-xs text-terra-deep/80">
          No aparecen en las columnas de abajo hasta que les asignes alguien. Haz clic para
          abrirlas o cobrarlas:
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          {citas.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setCitaAbierta(c)}
              className="inline-flex items-center gap-2 rounded-[3px] border border-[#cdaa9c] bg-white px-3 py-1.5 text-left text-xs text-ink transition-colors hover:border-marea"
            >
              <span className="font-mono font-semibold tabular-nums">{aHora(c.inicioMin)}</span>
              <span>{c.clientName}</span>
              <span className="text-muted">· {c.servicio}</span>
              <Badge tone={TONO[c.status] ?? "neutral"}>{ETIQUETA[c.status] ?? c.status}</Badge>
            </button>
          ))}
        </div>
      </div>

      <CitaDetalle
        key={citaAbierta?.id}
        cita={citaAbierta}
        lookups={lookups}
        onClose={() => setCitaAbierta(null)}
      />
    </>
  );
}
