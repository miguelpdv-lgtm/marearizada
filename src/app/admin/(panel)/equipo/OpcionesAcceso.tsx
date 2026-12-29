"use client";

import { useState } from "react";
import Link from "next/link";
import type { TeamMember, User } from "@prisma/client";
import { Field, Input, Select } from "@/components/admin/form";

const permisos = {
  canReplaceService: "Cambiar el servicio principal",
  canAddServices: "Añadir servicios",
  canAddProducts: "Añadir productos",
  canViewCommissions: "Ver sus comisiones",
} as const;

export function OpcionesAcceso({ member, cuentas }: {
  member?: TeamMember;
  cuentas: Pick<User, "id" | "email" | "role" | "active">[];
}) {
  const [id, elegir] = useState(member?.userId ?? "");
  const cuenta = cuentas.find(c => c.id === id);
  return (
    <fieldset className="space-y-4 border-t border-stone pt-5">
      <legend className="font-display text-xl">Acceso y permisos</legend>
      <Field label="Cuenta del panel" name="userId">
        <Select name="userId" value={id} onChange={e => elegir(e.target.value)}>
          <option value="">Sin cuenta vinculada</option>
          <option value="nueva">Crear cuenta de equipo</option>
          {cuentas.map(c => <option key={c.id} value={c.id}>{c.email}{!c.active && " (inactiva)"}</option>)}
        </Select>
      </Field>
      {id === "nueva" && (
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Correo de acceso" name="email"><Input type="email" name="email" required /></Field>
          <Field label="Contraseña inicial" name="password">
            <Input type="password" name="password" autoComplete="new-password" minLength={8} required />
          </Field>
        </div>
      )}
      {cuenta && <Link className="underline" href={`/admin/usuarios/${id}`}>Editar cuenta y rol</Link>}
      {id && (!cuenta || cuenta.role === "STAFF") && <>
        <p className="text-sm text-muted">Solo verá sus citas en el local asignado. No podrá cancelarlas ni moverlas.</p>
        {(Object.keys(permisos) as (keyof typeof permisos)[]).map(key => (
          <label key={key} className="flex items-center gap-2">
            <input type="checkbox" name={key} defaultChecked={member?.[key] ?? true} />
            {permisos[key]}
          </label>
        ))}
      </>}
      {cuenta && cuenta.role !== "STAFF" && <p>Esta cuenta tiene permisos ampliados por su rol.</p>}
    </fieldset>
  );
}
