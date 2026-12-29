"use client";

import { useActionState } from "react";
import type { ActionState } from "@/lib/actions";

export function Registro({ guardar, boton, children }: {
  guardar: (estado: ActionState, datos: FormData) => Promise<ActionState>;
  boton: string;
  children: React.ReactNode;
}) {
  const [estado, accion, pendiente] = useActionState(guardar, {});
  return (
    <form action={accion} className="flex flex-wrap items-end gap-3">
      {children}
      <button disabled={pendiente} className="btn btn-primary">{pendiente ? "Guardando…" : boton}</button>
      {estado.error && <span role="alert" className="text-sm text-red-700">{estado.error}</span>}
      {estado.message && <span role="status" className="text-sm text-marea">{estado.message}</span>}
    </form>
  );
}
