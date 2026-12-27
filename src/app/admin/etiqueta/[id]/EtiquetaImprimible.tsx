"use client";

import { useState } from "react";
import Link from "next/link";

import { CodigoBarras } from "@/components/admin/CodigoBarras";
import { formatCOP } from "@/lib/format";

type ProductoEtiqueta = {
  id: string;
  name: string;
  brand: string | null;
  size: string | null;
  price: number;
  barcode: string;
};

const PRESETS = [1, 2, 4, 6, 10, 20];

export function EtiquetaImprimible({ product }: { product: ProductoEtiqueta }) {
  const [copias, setCopias] = useState(1);
  const [mostrarPrecio, setMostrarPrecio] = useState(false);

  const subtitulo = [product.brand, product.size].filter(Boolean).join(" · ");
  const lista = Array.from({ length: copias }, (_, i) => i);

  return (
    <div className="min-h-screen bg-[#f2f8f7] px-4 py-6 text-black print:min-h-0 print:bg-white print:p-0">
      <style>{`
        @media print {
          @page {
            size: auto;
            margin: 3mm;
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
          .etiquetas-grid {
            display: flex !important;
            flex-wrap: wrap !important;
            gap: 2mm !important;
            justify-content: flex-start !important;
            padding: 0 !important;
          }
          .etiqueta-item {
            box-shadow: none !important;
            border: 0.5pt dashed #999 !important;
            page-break-inside: avoid !important;
            break-inside: avoid !important;
          }
        }
      `}</style>

      {/* Barra de controles (no se imprime) */}
      <div className="no-print mx-auto mb-8 max-w-3xl space-y-4 rounded-[6px] border-[1.5px] border-[#d3e3e1] bg-white p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <Link
              href={`/admin/productos/${product.id}`}
              className="text-sm font-medium text-[#5f6b68] hover:text-[#1c6f75]"
            >
              ← Volver al producto
            </Link>
            <h1 className="mt-2 font-display text-2xl font-bold text-[#0f3236]">
              Etiquetas de código de barras
            </h1>
            <p className="mt-1 text-sm text-[#5f6b68]">
              {product.name} · <span className="font-mono text-[#0f3236]">{product.barcode}</span>
            </p>
          </div>
          <button
            type="button"
            onClick={() => window.print()}
            className="btn btn-primary shrink-0"
          >
            Imprimir etiquetas
          </button>
        </div>

        <div className="flex flex-wrap items-end gap-6 border-t border-[#d3e3e1] pt-4">
          <div>
            <p className="mb-2 text-xs font-semibold tracking-[0.08em] text-[#5f6b68] uppercase">
              Cantidad de etiquetas
            </p>
            <div className="flex flex-wrap items-center gap-2">
              {PRESETS.map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setCopias(n)}
                  aria-pressed={copias === n}
                  className="admin-chip min-h-[34px] min-w-[38px] px-3 text-sm"
                >
                  {n}
                </button>
              ))}
              <input
                type="number"
                min={1}
                max={200}
                aria-label="Número de copias"
                value={copias}
                onChange={(e) =>
                  setCopias(Math.max(1, Math.min(200, Math.round(Number(e.target.value) || 1))))
                }
                className="admin-control !min-h-[34px] w-20 px-2 py-1 text-center text-sm"
              />
            </div>
          </div>

          <label className="flex max-w-sm cursor-pointer items-start gap-2.5 text-sm text-[#0f3236]">
            <input
              type="checkbox"
              checked={mostrarPrecio}
              onChange={(e) => setMostrarPrecio(e.target.checked)}
              className="mt-1 h-4 w-4 accent-[#1c6f75]"
            />
            <span>
              <span className="font-semibold">Mostrar precio en la etiqueta</span>
              <span className="block text-xs text-[#5f6b68]">
                Déjalo apagado si prefieres que cambiar el precio en el panel no obligue a
                reimprimir etiquetas ya pegadas.
              </span>
            </span>
          </label>
        </div>
      </div>

      {/* Vista previa e impresión */}
      <div className="etiquetas-grid mx-auto flex max-w-3xl flex-wrap justify-center gap-4">
        {lista.map((idx) => (
          <div
            key={idx}
            className="etiqueta-item flex w-[60mm] max-w-full flex-col items-center justify-center rounded-[4px] border border-[#0f3236]/20 bg-white px-[3mm] py-[2.5mm] text-center shadow-sm"
          >
            <p className="font-sans text-[8px] font-bold tracking-[0.18em] text-black uppercase">
              Marea Rizada
            </p>
            <p className="mt-[1mm] line-clamp-2 w-full font-sans text-[10px] leading-tight font-semibold text-black">
              {product.name}
            </p>
            {subtitulo && (
              <p className="mt-[0.5mm] truncate w-full font-sans text-[8px] text-black">
                {subtitulo}
              </p>
            )}
            <div className="mt-[1.5mm] w-full">
              <CodigoBarras
                value={product.barcode}
                height={44}
                showText
                className="mx-auto h-auto w-full max-w-[54mm]"
              />
            </div>
            {mostrarPrecio && (
              <p className="mt-[1mm] font-mono text-[10px] font-bold text-black tabular-nums">
                {formatCOP(product.price)}
              </p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
