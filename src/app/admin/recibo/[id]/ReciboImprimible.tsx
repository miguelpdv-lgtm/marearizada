"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";

import { CodigoBarras } from "@/components/admin/CodigoBarras";
import { METODO_PAGO_LABEL, type MetodoPago } from "@/lib/constants";
import { etiquetaDocumento } from "@/lib/documentos";
import { formatCOP, formatDateTime } from "@/lib/format";

export type ReciboVentaDTO = {
  id: string;
  code: string;
  createdAt: string;
  branch: {
    name: string;
    city: string;
    address: string;
    neighborhood: string | null;
    phone: string | null;
    whatsapp: string | null;
  };
  clientName: string | null;
  clientPhone: string | null;
  clientDocType: string | null;
  clientDocument: string | null;
  paymentMethod: string | null;
  notes: string | null;
  staffName: string | null;
  soldByName: string | null;
  appointmentCode: string | null;
  items: {
    id: string;
    name: string;
    quantity: number;
    unitPrice: number;
    discount: number;
    staffName: string | null;
  }[];
  payments: {
    id: string;
    method: string;
    amount: number;
  }[];
};

export function ReciboImprimible({
  venta,
  negocio,
  autoprint = false,
}: {
  venta: ReciboVentaDTO;
  negocio: {
    razonSocial: string | null;
    nit: string | null;
    ciudad: string | null;
    whatsapp: string | null;
  };
  autoprint?: boolean;
}) {
  const impresoRef = useRef(false);

  useEffect(() => {
    if (!autoprint || impresoRef.current) return;
    impresoRef.current = true;
    const t = window.setTimeout(() => {
      window.print();
    }, 150);
    return () => window.clearTimeout(t);
  }, [autoprint]);

  const bruto = venta.items.reduce((a, i) => a + i.unitPrice * i.quantity, 0);
  const descuentos = venta.items.reduce((a, i) => a + i.discount, 0);
  const total = bruto - descuentos;
  const telefono = venta.branch.whatsapp || venta.branch.phone || negocio.whatsapp;

  const metodoLabel = (m: string) => METODO_PAGO_LABEL[m as MetodoPago] ?? m;

  return (
    <div className="min-h-screen bg-[#f2f8f7] px-4 py-6 text-black print:min-h-0 print:bg-white print:p-0">
      <style>{`
        @media print {
          @page {
            size: 80mm auto;
            margin: 0;
          }
          html, body, .admin-area {
            background: #ffffff !important;
            margin: 0 !important;
            padding: 0 !important;
            min-height: 0 !important;
          }
          .no-print {
            display: none !important;
          }
          .recibo-papel {
            width: 72mm !important;
            max-width: 72mm !important;
            margin: 0 auto !important;
            padding: 3mm 2mm 6mm !important;
            border: 0 !important;
            box-shadow: none !important;
            border-radius: 0 !important;
          }
        }
      `}</style>

      {/* Controles de pantalla (no se imprimen) */}
      <div className="no-print mx-auto mb-6 flex max-w-md flex-wrap items-center justify-between gap-3 rounded-[6px] border-[1.5px] border-[#d3e3e1] bg-white p-4">
        <div className="flex flex-wrap gap-3 text-sm">
          <Link
            href={`/admin/ventas/${venta.id}`}
            className="font-medium text-[#5f6b68] hover:text-[#1c6f75]"
          >
            ← Volver a la venta
          </Link>
          {venta.appointmentCode && (
            <Link
              href="/admin/agenda"
              className="font-medium text-[#5f6b68] hover:text-[#1c6f75]"
            >
              ← Volver a la agenda
            </Link>
          )}
        </div>
        <button
          type="button"
          onClick={() => window.print()}
          className="btn btn-primary btn-sm"
        >
          Imprimir factura / recibo
        </button>
      </div>

      {/* Tirilla térmica de 80 mm (72 mm imprimibles) */}
      <article className="recibo-papel mx-auto w-full max-w-[302px] rounded-[4px] border border-[#0f3236]/20 bg-white px-4 py-5 font-mono text-[11px] leading-snug text-black shadow-sm tabular-nums">
        {/* Encabezado */}
        <header className="text-center">
          <h1 className="text-[15px] font-bold tracking-[0.14em] uppercase">Marea Rizada</h1>
          {negocio.razonSocial && (
            <p className="mt-0.5 text-[10px] font-semibold uppercase">{negocio.razonSocial}</p>
          )}
          {negocio.nit && <p className="text-[10px]">NIT: {negocio.nit}</p>}
          <p className="mt-1 text-[10px]">{venta.branch.name}</p>
          <p className="text-[10px]">
            {venta.branch.address}
            {venta.branch.neighborhood ? ` · ${venta.branch.neighborhood}` : ""}
          </p>
          <p className="text-[10px]">{negocio.ciudad || venta.branch.city}</p>
          {telefono && <p className="text-[10px]">Tel/WA: {telefono}</p>}
        </header>

        <hr className="my-2.5 border-0 border-t border-dashed border-black" />

        {/* Metadatos del comprobante */}
        <section className="space-y-0.5 text-[10px]">
          <div className="flex justify-between gap-2">
            <span>Comprobante:</span>
            <strong className="text-right">{venta.code}</strong>
          </div>
          <div className="flex justify-between gap-2">
            <span>Fecha:</span>
            <span className="text-right">{formatDateTime(venta.createdAt)}</span>
          </div>
          <div className="flex justify-between gap-2">
            <span>Origen:</span>
            <span className="text-right">
              {venta.appointmentCode ? `Cita ${venta.appointmentCode}` : "Mostrador"}
            </span>
          </div>
          {venta.staffName && (
            <div className="flex justify-between gap-2">
              <span>Atendió:</span>
              <span className="text-right">{venta.staffName}</span>
            </div>
          )}
          {venta.soldByName && (
            <div className="flex justify-between gap-2">
              <span>Caja:</span>
              <span className="text-right">{venta.soldByName}</span>
            </div>
          )}
        </section>

        <hr className="my-2.5 border-0 border-t border-dashed border-black" />

        {/* Datos de cliente */}
        <section className="space-y-0.5 text-[10px]">
          <p>
            Cliente: <strong>{venta.clientName || "Consumidor final"}</strong>
          </p>
          {venta.clientDocument && (
            <p>
              {etiquetaDocumento(venta.clientDocType)}: {venta.clientDocument}
            </p>
          )}
          {venta.clientPhone && <p>Tel: {venta.clientPhone}</p>}
        </section>

        <hr className="my-2.5 border-0 border-t border-dashed border-black" />

        {/* Detalle de ítems */}
        <section>
          <div className="mb-1.5 flex justify-between text-[10px] font-bold uppercase">
            <span>Detalle</span>
            <span>Total</span>
          </div>
          <ul className="space-y-1.5">
            {venta.items.map((item) => {
              const subtotal = item.unitPrice * item.quantity;
              const neto = subtotal - item.discount;
              return (
                <li key={item.id} className="text-[10.5px]">
                  <div className="flex items-start justify-between gap-2">
                    <span className="min-w-0 break-words">
                      {item.quantity}× {item.name}
                    </span>
                    <span className="shrink-0 font-semibold">{formatCOP(neto)}</span>
                  </div>
                  {item.quantity > 1 && (
                    <p className="text-[9.5px]">
                      {item.quantity} × {formatCOP(item.unitPrice)}
                    </p>
                  )}
                  {item.discount > 0 && (
                    <p className="text-[9.5px]">
                      Lista {formatCOP(subtotal)} · Dcto −{formatCOP(item.discount)}
                    </p>
                  )}
                </li>
              );
            })}
          </ul>
        </section>

        <hr className="my-2.5 border-0 border-t border-dashed border-black" />

        {/* Totales */}
        <section className="space-y-1 text-[10.5px]">
          {descuentos > 0 && (
            <>
              <div className="flex justify-between">
                <span>Subtotal:</span>
                <span>{formatCOP(bruto)}</span>
              </div>
              <div className="flex justify-between">
                <span>Descuento:</span>
                <span>−{formatCOP(descuentos)}</span>
              </div>
            </>
          )}
          <div className="flex justify-between text-[13px] font-bold">
            <span>TOTAL</span>
            <span>{formatCOP(total)}</span>
          </div>
        </section>

        {/* Medios de pago */}
        <section className="mt-2 space-y-0.5 border-t border-dashed border-black pt-2 text-[10px]">
          <p className="font-bold uppercase">Pago</p>
          {venta.payments.length > 0 ? (
            venta.payments.map((p) => (
              <div key={p.id} className="flex justify-between">
                <span>{metodoLabel(p.method)}</span>
                <span>{formatCOP(p.amount)}</span>
              </div>
            ))
          ) : (
            <p>
              {venta.paymentMethod ? metodoLabel(venta.paymentMethod) : "Sin especificar"}
            </p>
          )}
        </section>

        {venta.notes && (
          <section className="mt-2 border-t border-dashed border-black pt-2 text-[9.5px]">
            <p>Nota: {venta.notes}</p>
          </section>
        )}

        <hr className="my-3 border-0 border-t border-dashed border-black" />

        {/* Código de barras del comprobante */}
        <footer className="text-center">
          <CodigoBarras
            value={venta.code}
            height={36}
            showText
            className="mx-auto h-auto w-full max-w-[56mm]"
          />
          <p className="mt-2 text-[10.5px] font-bold">¡Gracias por tu visita!</p>
          <p className="mt-0.5 text-[9px]">Comprobante de venta interno</p>
        </footer>
      </article>
    </div>
  );
}
