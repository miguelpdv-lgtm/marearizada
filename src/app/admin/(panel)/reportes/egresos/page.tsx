import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { etiquetaPeriodo, moverPeriodo } from "@/lib/reportPeriod";
import { hoyBogota } from "@/lib/agenda";
import { formatCOP } from "@/lib/format";
import { PageHeader, Table, Th, Td } from "@/components/admin/ui";
import { Registro } from "../../Registro";
import { Metrica } from "../Metrica";
import { guardarEgreso } from "./actions";

const campo = "block rounded-lg border border-stone bg-white p-2.5 text-sm";

export default async function Egresos({ searchParams }: { searchParams: Promise<{ mes?: string }> }) {
  const user = await requireUser();
  if (user.role !== "ADMIN") redirect("/admin");
  const { mes: consulta } = await searchParams;
  const mes = consulta && /^\d{4}-(0[1-9]|1[0-2])$/.test(consulta) ? consulta : hoyBogota().slice(0, 7);
  const fecha = mes + "-01";
  const anterior = moverPeriodo("mes", fecha, -1).slice(0, 7);
  const siguiente = moverPeriodo("mes", fecha, 1).slice(0, 7);
  const anio = mes.slice(0, 4);
  const conceptos = await prisma.expenseCategory.findMany({
    orderBy: { name: "asc" },
    include: { entries: { where: { OR: [{ month: { startsWith: anio } }, { month: anterior }] } } },
  });
  const filas = conceptos.map(c => ({
    ...c, actual: c.entries.find(e => e.month === mes)?.amount,
    previo: c.entries.find(e => e.month === anterior)?.amount,
  }));
  const total = filas.reduce((s, f) => s + (f.actual ?? 0), 0);
  const previo = filas.reduce((s, f) => s + (f.previo ?? 0), 0);
  const meses = Array.from({ length: 12 }, (_, i) => {
    const clave = anio + "-" + String(i + 1).padStart(2, "0");
    const valores = conceptos.flatMap(c => c.entries.filter(e => e.month === clave));
    return { clave, total: valores.reduce((s, v) => s + v.amount, 0), registrado: valores.length > 0 };
  });
  return <div className="mr-reports">
    <PageHeader title="Egresos" breadcrumb={{ label: "Reportes", href: "/admin/reportes" }}
      description="Registra el total mensual de cada concepto en pesos colombianos." />
    <div className="mr-controls mb-5 flex flex-wrap items-center gap-4">
      <Link href={`?mes=${anterior}`} aria-label="Mes anterior">←</Link>
      <h2 className="font-display text-xl">{etiquetaPeriodo("mes", fecha)}</h2>
      <Link href={`?mes=${siguiente}`} aria-label="Mes siguiente">→</Link>
      <form className="flex flex-wrap gap-2">
        <input key={mes} className={campo} type="month" name="mes" defaultValue={mes} aria-label="Mes" required />
        <button className="btn btn-outline">Ver mes</button>
      </form>
    </div>
    <div className="admin-card grid grid-cols-2 gap-px !bg-[#d3e3e1] xl:grid-cols-4">
      <Metrica principal label="Egresos del mes" valor={formatCOP(total)} />
      <Metrica label="Mes anterior" valor={formatCOP(previo)} />
      <Metrica label="Variación en pesos" valor={formatCOP(total - previo)} />
      <Metrica label={`Total de ${anio}`} valor={formatCOP(meses.reduce((s, m) => s + m.total, 0))} />
    </div>
    <section key={mes} className="admin-card my-5 p-5">
      <h2 className="mb-3 font-display text-xl">Nuevo concepto</h2>
      <Registro guardar={guardarEgreso} boton="Crear y guardar">
        <input type="hidden" name="mes" value={mes} />
        <label>Concepto<input className={campo} name="nombre" required maxLength={100} placeholder="Ej. Energía eléctrica" /></label>
        <label>Valor del mes<input className={campo} type="number" name="valor" min={0} required /></label>
      </Registro>
    </section>
    {!!filas.length && <Table>
      <thead><tr><Th>Concepto</Th><Th>Mes anterior</Th><Th>Este mes</Th><Th>Actualizar valor (COP)</Th></tr></thead>
      <tbody>{filas.map(f => <tr key={f.id + mes}>
        <Td>{f.name}</Td><Td>{f.previo == null ? "—" : formatCOP(f.previo)}</Td>
        <Td>{f.actual == null ? "—" : formatCOP(f.actual)}</Td>
        <Td><Registro guardar={guardarEgreso} boton="Guardar">
          <input type="hidden" name="mes" value={mes} />
          <input type="hidden" name="categoria" value={f.id} />
          <input aria-label={f.name} className={campo + " w-36"} name="valor" type="number" min={0} defaultValue={f.actual} required />
        </Registro></Td>
      </tr>)}</tbody>
    </Table>}
    <h2 className="mb-3 mt-7 font-display text-2xl">Historial de {anio}</h2>
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-6">
      {meses.map(m => <Link key={m.clave} href={`?mes=${m.clave}`} className="admin-card p-4 text-sm" aria-current={mes === m.clave ? "date" : undefined}>
        {etiquetaPeriodo("mes", m.clave + "-01").split(" ")[0]}
        <strong className="block">{m.registrado ? formatCOP(m.total) : "—"}</strong>
      </Link>)}
    </div>
  </div>;
}
