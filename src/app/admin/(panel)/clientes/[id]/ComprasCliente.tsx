import Link from "next/link";

import { Badge } from "@/components/admin/ui";
import { formatCOP, formatDate } from "@/lib/format";

export type Compra = {
  id: string;
  /** ISO */
  fecha: string;
  fuente: "Cita" | "Venta";
  sede: string;
  detalle: string;
  monto: number;
  href?: string;
};

const TONO_FUENTE: Record<Compra["fuente"], "neutral" | "gold"> = {
  Cita: "neutral",
  Venta: "gold",
};

/** Lista productos de citas abiertas y ventas registradas; si viene `href`,
 * permite abrir el detalle de la venta (e imprimir su recibo). */
export function ComprasCliente({ compras }: { compras: Compra[] }) {
  return (
    <div className="divide-y divide-stone border border-stone bg-white">
      {compras.map((c) => {
        const contenido = (
          <>
            <div className="min-w-0">
              <p className="truncate text-sm text-ink">{c.detalle}</p>
              <p className="t-small mt-0.5">
                {formatDate(c.fecha)} · {c.sede}
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-3">
              <span className="text-sm text-ink tabular-nums">{formatCOP(c.monto)}</span>
              <Badge tone={TONO_FUENTE[c.fuente]}>{c.fuente}</Badge>
            </div>
          </>
        );

        return c.href ? (
          <Link
            key={`${c.fuente}-${c.id}`}
            href={c.href}
            className="flex items-center justify-between gap-4 p-5 transition-colors hover:bg-[#effbfb]"
          >
            {contenido}
          </Link>
        ) : (
          <div key={`${c.fuente}-${c.id}`} className="flex items-center justify-between gap-4 p-5">
            {contenido}
          </div>
        );
      })}
    </div>
  );
}
