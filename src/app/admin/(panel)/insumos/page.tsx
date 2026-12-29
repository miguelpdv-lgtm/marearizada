import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { formatDateTime } from "@/lib/format";
import { PageHeader, EmptyState, Table, Th, Td } from "@/components/admin/ui";
import { Registro } from "../Registro";
import { ingresar, asignar, agotar } from "./actions";

const campo = "block max-w-full rounded-lg border border-stone bg-white p-2.5 text-sm";

export default async function Insumos() {
  const user = await requireUser(true);
  const admin = user.role === "ADMIN";
  if (!admin && !(user.role === "STAFF" && user.member)) redirect("/admin");
  const [productos, equipo, entregas] = await Promise.all([
    admin ? prisma.supply.findMany({ orderBy: { name: "asc" } }) : [],
    admin ? prisma.teamMember.findMany({
      where: { active: true, branchId: { not: null }, user: { active: true, role: "STAFF" } },
      select: { id: true, name: true }, orderBy: { name: "asc" },
    }) : [],
    prisma.supplyAssignment.findMany({
      where: admin ? {} : { staffId: user.member!.id },
      include: { staff: { select: { name: true } }, supply: { select: { name: true } } },
      orderBy: [{ exhaustedAt: { sort: "desc", nulls: "first" } }, { assignedAt: "desc" }],
    }),
  ]);
  const activas = entregas.filter(e => !e.exhaustedAt);
  const agotadas = entregas.filter(e => e.exhaustedAt);
  return <>
    <PageHeader title={admin ? "Bodega de insumos" : "Mis insumos"}
      description={admin ? "Cada entrega descuenta una unidad del inventario de uso interno." : "Cuando termines una unidad, registra cuántos servicios realizaste con ella."} />
    {admin && <>
      <section className="admin-card mb-6 p-5">
        <h2 className="mb-4 font-display text-xl">Entrada de insumos</h2>
        <Registro guardar={ingresar} boton="Registrar entrada">
          <label>Producto y presentación
            <input list="insumos" className={campo} name="nombre" placeholder="Ej. Champú 500 ml" required maxLength={120} />
          </label>
          <datalist id="insumos">{productos.map(p => <option key={p.id} value={p.name} />)}</datalist>
          <label>Unidades<input className={campo + " w-28"} type="number" name="cantidad" required min={1} max={100000} /></label>
        </Registro>
      </section>
      {!equipo.length && <p className="mb-4">Vincula una cuenta activa desde Equipo para entregar insumos.</p>}
      {!!productos.length && <Table>
        <thead><tr><Th>Insumo</Th><Th>En bodega</Th><Th>En uso</Th><Th>Servicios por unidad agotada</Th><Th>Entrega</Th></tr></thead>
        <tbody>{productos.map(p => {
          const historial = agotadas.filter(e => e.supplyId === p.id);
          const total = historial.reduce((s, e) => s + (e.serviceCount ?? 0), 0);
          return <tr key={p.id}>
            <Td>{p.name}</Td><Td>{p.stock}</Td><Td>{activas.filter(e => e.supplyId === p.id).length}</Td>
            <Td>{historial.length ? (total / historial.length).toLocaleString("es-CO", { maximumFractionDigits: 1 }) : "—"}</Td>
            <Td>{!p.stock ? "Agotado" : equipo.length > 0 && <Registro guardar={asignar} boton="Entregar 1">
              <input type="hidden" name="insumo" value={p.id} />
              <select name="profesional" aria-label={`Entregar ${p.name} a`} className={campo} required>
                <option value="">Profesional</option>
                {equipo.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
              </select>
            </Registro>}</Td>
          </tr>;
        })}</tbody>
      </Table>}
    </>}
    <h2 className="mb-3 mt-7 font-display text-2xl">En uso · {activas.length}</h2>
    {!activas.length && <EmptyState title="Sin entregas en uso" />}
    {activas.map(e => <div key={e.id} className="admin-card mb-3 flex flex-wrap items-center justify-between gap-4 p-4">
      <div><strong>{e.supply.name}</strong><p className="text-sm text-muted">{e.staff.name} · {formatDateTime(e.assignedAt)}</p></div>
      {!admin && <Registro guardar={agotar} boton="Avisar que se agotó">
        <input type="hidden" name="entrega" value={e.id} />
        <label>Servicios realizados<input className={campo} type="number" min={0} max={100000} name="servicios" required /></label>
      </Registro>}
    </div>)}
    <h2 className="mb-3 mt-7 font-display text-2xl">Avisos de agotamiento · {agotadas.length}</h2>
    {!!agotadas.length && <Table>
      <thead><tr><Th>Producto</Th><Th>Profesional</Th><Th>Entrega</Th><Th>Agotamiento</Th><Th>Servicios</Th></tr></thead>
      <tbody>{agotadas.map(e => <tr key={e.id}>
        <Td>{e.supply.name}</Td><Td>{e.staff.name}</Td><Td>{formatDateTime(e.assignedAt)}</Td>
        <Td>{formatDateTime(e.exhaustedAt!)}</Td><Td>{e.serviceCount}</Td>
      </tr>)}</tbody>
    </Table>}
  </>;
}
