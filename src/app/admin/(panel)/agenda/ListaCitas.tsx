"use client";

import { useState } from "react";

import { Badge, EmptyState } from "@/components/admin/ui";
import { cambiarEstado } from "./actions";
import { CitaDetalle, type CitaEditable } from "./CitaDetalle";
import { ETIQUETA, TONO } from "./estado";
import type { Lookups } from "./ReservaForm";

export type CitaLista = CitaEditable & {
  ciudad: string;
  profesional: string | null;
};

export type GrupoDia = {
  fecha: string;
  titulo: string;
  citas: CitaLista[];
};

const aHora = (min: number) =>
  `${String(Math.floor(min / 60)).padStart(2, "0")}:${String(min % 60).padStart(2, "0")}`;

/**
 * Vista de lista interactiva de la agenda: además de cambiar el estado rápido,
 * permite abrir el detalle completo de cualquier cita para añadir productos
 * (con pistola lectora), cobrarla e imprimir el recibo.
 */
export function ListaCitas({
  grupos,
  lookups,
}: {
  grupos: GrupoDia[];
  lookups: Lookups;
}) {
  const [citaAbierta, setCitaAbierta] = useState<CitaLista | null>(null);

  if (grupos.length === 0) {
    return (
      <EmptyState
        title="No hay reservas en este rango"
        description="Las reservas que hagan desde el sitio aparecen aquí."
      />
    );
  }

  return (
    <>
      <div className="space-y-8">
        {grupos.map((grupo) => (
          <section key={grupo.fecha}>
            <h2 className="t-card mb-3 border-b border-stone pb-2 text-ink">
              {grupo.titulo}
              <span className="ml-3 text-xs font-normal text-muted">
                {grupo.citas.length} {grupo.citas.length === 1 ? "reserva" : "reservas"}
              </span>
            </h2>

            <div className="divide-y divide-stone border border-stone bg-white">
              {grupo.citas.map((c) => (
                <div
                  key={c.id}
                  className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center"
                >
                  <div className="w-20 shrink-0">
                    <p className="font-mono text-lg text-ink tabular-nums">{aHora(c.inicioMin)}</p>
                    <p className="t-small font-mono tabular-nums">{aHora(c.finMin)}</p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setCitaAbierta(c)}
                    className="min-w-0 flex-1 text-left transition-opacity hover:opacity-80"
                  >
                    <p className="text-sm font-medium text-ink underline-offset-2 hover:underline">
                      {c.clientName}
                      {c.firstVisit && (
                        <span className="ml-2 bg-gold-500 px-1.5 py-0.5 text-[10px] font-semibold text-ink">
                          Primera vez
                        </span>
                      )}
                    </p>
                    <p className="t-small mt-0.5">
                      {c.servicio} · {c.ciudad}
                      {c.profesional ? ` · ${c.profesional}` : " · Sin asignar"}
                    </p>
                    <p className="t-small mt-0.5 text-clay">
                      {c.clientPhone}
                      {c.curlType && ` · rizo ${c.curlType.toLowerCase()}`}
                      {` · ${c.code}`}
                    </p>
                    {c.notes && (
                      <p className="t-small mt-1.5 border-l-2 border-stone pl-2 text-muted">
                        {c.notes}
                      </p>
                    )}
                  </button>

                  <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-2 sm:shrink-0">
                    <Badge tone={TONO[c.status] ?? "neutral"}>
                      {ETIQUETA[c.status] ?? c.status}
                    </Badge>

                    <button
                      type="button"
                      onClick={() => setCitaAbierta(c)}
                      className="btn btn-primary btn-sm"
                    >
                      Abrir / Cobrar
                    </button>

                    <form action={cambiarEstado} className="flex min-w-0 items-center gap-2">
                      <input type="hidden" name="id" value={c.id} />
                      <select
                        name="estado"
                        defaultValue={c.status}
                        aria-label={`Estado de la cita de ${c.clientName}`}
                        className="admin-control !min-h-[38px] w-auto min-w-0 px-2 py-1.5 text-sm"
                      >
                        {/* "Atendida" se pone con "Finalizar cita" (genera la venta) y
                            "Esperando abono" solo lo pone la reserva en línea. */}
                        {Object.entries(ETIQUETA)
                          .filter(([v]) => (v !== "ATENDIDA" && v !== "POR_PAGAR") || c.status === v)
                          .map(([v, l]) => (
                            <option key={v} value={v}>
                              {l}
                            </option>
                          ))}
                      </select>
                      <button type="submit" className="btn btn-outline btn-sm">
                        Guardar
                      </button>
                    </form>
                  </div>
                </div>
              ))}
            </div>
          </section>
        ))}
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
