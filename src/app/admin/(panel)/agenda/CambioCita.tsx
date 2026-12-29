"use client";

import { useActionState, useState } from "react";
import { actualizarMiCita } from "./mi-cita";

export function CambioCita({ cita, version, acciones }: {
  cita: string;
  version: string;
  acciones: { tipo: string; texto: string; opciones: { id: string; label: string }[] }[];
}) {
  const [estado, guardar, pendiente] = useActionState(actualizarMiCita, {});
  const [tipo, elegir] = useState("");
  const accion = acciones.find(a => a.tipo === tipo && a.opciones.length);
  return <>
    <div className="flex flex-wrap gap-2">
      {acciones.filter(a => a.opciones.length).map(a => (
        <button key={a.tipo} disabled={pendiente} aria-expanded={accion === a}
          className={accion === a ? "btn btn-primary" : "btn btn-outline"}
          onClick={() => elegir(tipo === a.tipo ? "" : a.tipo)}>{a.texto}</button>
      ))}
    </div>
    {accion && <form key={tipo} action={guardar} className="flex flex-wrap items-center gap-3">
      <input type="hidden" name="cita" value={cita} />
      <input type="hidden" name="version" value={version} />
      <input type="hidden" name="accion" value={tipo} />
      <select name="opcion" aria-label={accion.texto} required className="max-w-full border border-stone p-2">
        <option value="">Selecciona una opción</option>
        {accion.opciones.map(o => <option key={o.id} value={o.id}>{o.label}</option>)}
      </select>
      {tipo === "producto" && <label>Cantidad <input className="w-16 border border-stone p-2" type="number" name="cantidad" defaultValue={1} min={1} required /></label>}
      {tipo === "reemplazar" && <p className="w-full text-sm text-muted">Se aplicarán el precio y la duración del nuevo servicio. Se conservan el abono y los adicionales.</p>}
      <button className="btn btn-primary" disabled={pendiente}>{pendiente ? "Guardando…" : "Confirmar cambio"}</button>
    </form>}
    {estado.error && <p role="alert" className="text-red-700">{estado.error}</p>}
    {estado.message && <p role="status">{estado.message}</p>}
  </>;
}
