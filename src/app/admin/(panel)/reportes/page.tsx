import Link from "next/link";

import { PageHeader } from "@/components/admin/ui";
import { PeriodoSwitcher } from "@/components/admin/PeriodoSwitcher";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { sedeEfectiva, sedesPermitidas } from "@/lib/branchAccess";
import { aUtc, hoyBogota } from "@/lib/agenda";
import { esPeriodo, etiquetaPeriodo, moverPeriodo, periodoAnterior, rangoPeriodo, type Periodo } from "@/lib/reportPeriod";
import { formatCOP } from "@/lib/format";
import { ETIQUETA } from "../agenda/estado";
import { METODO_PAGO_LABEL, type MetodoPago } from "@/lib/constants";
import { mediosDePagoReporte, resumenReporte } from "./queries";
import { Actividad } from "./Charts";
import type { Tajada } from "@/components/admin/GraficaDona";
import { desgloseVentas, tajadasDesglose } from "@/lib/desgloseVentas";

export const dynamic = "force-dynamic";
export const metadata = { title: "Reportes" };

export default async function ReportesPage({
  searchParams,
}: {
  searchParams: Promise<{ periodo?: string; fecha?: string; sede?: string }>;
}) {
  const sp = await searchParams;
  const hoy = hoyBogota();

  const periodo: Periodo = esPeriodo(sp.periodo) ? sp.periodo : "mes";
  const fecha = sp.fecha && /^\d{4}-\d{2}-\d{2}$/.test(sp.fecha) ? sp.fecha : hoy;
  const { desde, hasta } = rangoPeriodo(periodo, fecha);
  const { desde: desdeAnterior, hasta: hastaAnterior } = periodoAnterior(periodo, fecha);

  const user = await requireUser();
  const todasLasSedes = await prisma.branch.findMany({
    where: { active: true },
    orderBy: { order: "asc" },
    select: { id: true, city: true },
  });
  const sedes = sedesPermitidas(user, todasLasSedes);
  const sedeId = sedeEfectiva(sedes, sp.sede);

  if (sedes.length === 0) {
    return (
      <PageHeader
        title="Reportes"
        description="No tienes ningún local asignado — pídele a un administrador que te asigne uno en Usuarios."
      />
    );
  }

  const [actual, anterior, medios, desglose] = await Promise.all([
    resumenReporte({ desde, hasta, branchId: sedeId }),
    resumenReporte({ desde: desdeAnterior, hasta: hastaAnterior, branchId: sedeId }),
    mediosDePagoReporte({ desde, hasta, branchId: sedeId }),
    desgloseVentas({
      branchIds: sedeId ? [sedeId] : sedes.map((s) => s.id),
      desde: aUtc(desde, "00:00"),
      hasta: aUtc(hasta, "00:00"),
    }),
  ]);
  const detalle = tajadasDesglose(desglose);
  const masUsado = medios[0];
  const etiquetaMedio = (m: string) => METODO_PAGO_LABEL[m as MetodoPago] ?? m;

  const enlace = (extra: Record<string, string | undefined>) => {
    const p = new URLSearchParams();
    const base = {
      periodo: periodo === "mes" ? undefined : periodo,
      fecha: fecha === hoy ? undefined : fecha,
      sede: sedeId,
      ...extra,
    };
    for (const [k, v] of Object.entries(base)) if (v) p.set(k, v);
    return `/admin/reportes?${p.toString()}`;
  };

  const enlaceExportar = () => {
    const p = new URLSearchParams({ tipo: "resumen", desde, hasta });
    if (sedeId) p.set("sede", sedeId);
    return `/admin/reportes/exportar?${p.toString()}`;
  };

  const delta = (a: number, b: number) =>
    b === 0 ? null : Math.round(((a - b) / b) * 1000) / 10;

  return (
    <div className="mr-reports">
      <PageHeader
        title="Reportes"
        description="Las variaciones comparan el período elegido con el anterior."
        action={{ label: "Comisiones", href: "/admin/reportes/comisiones" }}
      />

      {/* Con un solo local no hay nada que filtrar. */}
      <div className={sedes.length > 1 ? "mb-6 flex" : "hidden"}>
        {sedes.length > 1 && (
          <Link
            href={enlace({ sede: undefined })}
            className={`border px-4 py-2 text-sm transition-colors ${
              !sedeId ? "border-[1.5px] border-[#1c6f75] bg-[#9ee5e7] font-semibold text-[#1f2725]" : "border-[1.5px] border-[#d3e3e1] bg-white text-[#3d4643] hover:border-[#1c6f75]"
            }`}
          >
            Ambas
          </Link>
        )}
        {sedes.map((s) => (
          <Link
            key={s.id}
            href={enlace({ sede: s.id })}
            className={`border border-l-0 px-4 py-2 text-sm transition-colors ${
              sedeId === s.id ? "border-[1.5px] border-[#1c6f75] bg-[#9ee5e7] font-semibold text-[#1f2725]" : "border-[1.5px] border-[#d3e3e1] bg-white text-[#3d4643] hover:border-[#1c6f75]"
            }`}
          >
            {s.city}
          </Link>
        ))}
      </div>

      <div className="mr-controls">
        <PeriodoSwitcher
          periodo={periodo}
          etiqueta={etiquetaPeriodo(periodo, fecha)}
          hrefPeriodo={(p) => enlace({ periodo: p === "mes" ? undefined : p })}
          navegacion={{
            anterior: enlace({ fecha: moverPeriodo(periodo, fecha, -1) }),
            hoy: enlace({ fecha: undefined }),
            siguiente: enlace({ fecha: moverPeriodo(periodo, fecha, 1) }),
          }}
          extra={
            <a
              href={enlaceExportar()}
              className="btn btn-outline px-4 py-2 text-xs"
            >
              Descargar CSV
            </a>
          }
        />

      </div>
      <div className="admin-card grid grid-cols-2 gap-px !bg-[#d3e3e1] xl:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <Metrica label="Ingresos de citas atendidas" valor={formatCOP(actual.ingresos)} delta={delta(actual.ingresos, anterior.ingresos)} principal />
        <Metrica label="Reservas" valor={actual.totalReservas} delta={delta(actual.totalReservas, anterior.totalReservas)} />
        <Metrica label="Clientes nuevos" valor={actual.nuevosClientes} delta={delta(actual.nuevosClientes, anterior.nuevosClientes)} />
        <Metrica label="Ocupación estimada" valor={actual.ocupacion != null ? `${Math.round(actual.ocupacion * 100)}%` : "—"} />
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1.8fr)_minmax(18rem,1fr)]">
        <Actividad key={`${desde}-${hasta}-${sedeId}`} datos={actual.porDia} />
        <section className="admin-card p-5 sm:p-6">
          <h2 className="font-display text-xl text-ink">Estado de las citas</h2>
          <dl className="mt-4 space-y-3">
            {Object.entries(ETIQUETA).map(([estado, etiqueta]) => {
              const n = actual.porEstado[estado] ?? 0;
              return (
                <div key={estado} className="grid grid-cols-[9rem_1fr_2rem] items-center gap-2 text-sm">
                  <dt>{etiqueta}</dt>
                  <dd className="col-span-2 flex items-center gap-2">
                    <Barra n={n} total={actual.totalReservas} />
                    <strong className="w-9 text-right">{n}</strong>
                  </dd>
                </div>
              );
            })}
          </dl>
          <div className="mt-5 flex flex-wrap justify-between gap-2 border-t border-stone pt-4 text-sm">
            <span>Desde la web <b>{actual.online}</b></span>
            <span>En el salón <b>{actual.manual}</b></span>
          </div>
        </section>
      </div>

      <section className="mt-8">
        <h2 className="font-display text-2xl text-ink">Cobros del período</h2>
        <p className="mb-4 mt-1 text-sm text-muted">Incluye ventas, citas atendidas y cobros históricos importados.</p>
        <div className="grid gap-5 xl:grid-cols-2">
          <Desglose titulo="Servicios y productos" filas={detalle.tipo} />
          <Desglose titulo="Medios de pago" filas={detalle.metodo} />
        </div>
        {masUsado && <p className="mt-3 text-sm text-muted">
          Medio más usado · {etiquetaMedio(masUsado.medio)} ({masUsado.veces} {masUsado.veces === 1 ? "pago" : "pagos"})
        </p>}
      </section>
    </div>
  );
}

function Metrica({ label, valor, delta, principal }: {
  label: string; valor: string | number; delta?: number | null; principal?: boolean;
}) {
  return (
    <div className={`min-w-0 p-4 sm:p-6 ${principal ? "bg-[#103639] text-white" : "bg-white text-ink"}`}>
      <p className="text-sm font-medium">{label}</p>
      <p className="mt-2 text-[clamp(1.1rem,1.9vw,1.8rem)] font-bold tracking-tight [overflow-wrap:anywhere]">{valor}</p>
      {delta != null && <p className={`mt-1 text-xs font-semibold ${principal ? "text-[#9ee5e7]" : "text-[#25656b]"}`}>
        {delta > 0 ? "+" : ""}{delta.toLocaleString("es-CO")} %
      </p>}
    </div>
  );
}

function Barra({ n, total }: { n: number; total: number }) {
  return (
    <span aria-hidden="true" className="block h-2 flex-1 overflow-hidden rounded-full bg-[#e8f2f1]">
      <span className="block h-full rounded-full bg-[#298589]" style={{ width: `${total ? n / total * 100 : 0}%` }} />
    </span>
  );
}

function Desglose({ titulo, filas }: { titulo: string; filas: Tajada[] }) {
  const total = filas.reduce((suma, fila) => suma + fila.valor, 0);
  return (
    <section className="admin-card p-5 sm:p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="font-display text-xl">{titulo}</h3>
        <strong>{formatCOP(total)}</strong>
      </div>
      {total === 0 ? <p className="mt-4 text-sm text-muted">Sin cobros registrados.</p> :
        filas.filter(f => f.valor > 0).sort((a,b) => b.valor - a.valor).map(f => (
          <div key={f.id} className="mt-5">
            <div className="mb-2 flex flex-wrap justify-between gap-2 text-sm">
              <span>{f.label} · {Math.round(f.valor / total * 100)} %</span>
              <b>{formatCOP(f.valor)}</b>
            </div>
            <Barra n={f.valor} total={total} />
          </div>
        ))}
    </section>
  );
}
