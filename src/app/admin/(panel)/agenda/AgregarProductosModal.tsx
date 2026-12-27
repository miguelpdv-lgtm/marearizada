"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { CerrarConEscape } from "@/components/admin/CerrarConEscape";
import { Thumb } from "@/components/admin/ui";
import type { ProfesionalOpcion } from "@/components/admin/BuscadorCatalogo";
import { formatCOP } from "@/lib/format";
import { usePistolaBarras } from "@/lib/scanner";
import {
  agregarProductoACita,
  cambiarCantidadProductoCita,
  quitarItemCita,
  type ItemDTO,
} from "./items-actions";
import type { LookupProducto } from "./ReservaForm";

/** Sin tildes ni mayúsculas: "hidratacion" encuentra "Hidratación". */
const normalizar = (t: string) =>
  t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();

function IconoBarras({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="square"
      className={className}
      aria-hidden="true"
    >
      <path d="M3 5v14M6 5v14M9 5v10M11 5v14M14 5v10M16 5v14M19 5v10M21 5v14" />
    </svg>
  );
}

/**
 * Pop-up de venta de productos dentro de una cita.
 *
 * Mientras está abierto, escucha la pistola lectora USB (SAT PCS) de forma
 * continua para ir agregando productos al instante. También permite buscarlos
 * manualmente por nombre, marca, presentación o código.
 */
export function AgregarProductosModal({
  abierto,
  onClose,
  appointmentId,
  branchId,
  productos,
  equipo,
  staffIdInicial,
  items,
  onItemsChange,
}: {
  abierto: boolean;
  onClose: () => void;
  appointmentId: string;
  branchId: string;
  productos: LookupProducto[];
  equipo: ProfesionalOpcion[];
  staffIdInicial: string;
  items: ItemDTO[];
  onItemsChange: (items: ItemDTO[], endsAt: string) => void;
}) {
  const [busqueda, setBusqueda] = useState("");
  const [staffId, setStaffId] = useState(staffIdInicial);
  const [itemsVisibles, setItemsVisibles] = useState<ItemDTO[]>(items);
  const [deltaStock, setDeltaStock] = useState<Record<string, number>>({});
  const [stockBase, setStockBase] = useState<Record<string, number>>({});
  const [ultimoAgregado, setUltimoAgregado] = useState<string | null>(null);
  const [errorScan, setErrorScan] = useState<string | null>(null);
  const [enCola, setEnCola] = useState(0);

  const colaRef = useRef<Promise<void>>(Promise.resolve());
  const enColaRef = useRef(0);
  const deltaStockRef = useRef<Record<string, number>>({});
  const ultimoConfirmadoRef = useRef<ItemDTO[]>(items);
  const flashTimerRef = useRef<number | null>(null);
  const staffIdRef = useRef(staffId);

  const aplicarDeltaStock = useCallback((productId: string, delta: number, clampZero = false) => {
    const actual = deltaStockRef.current[productId] ?? 0;
    const siguiente = clampZero ? Math.max(0, actual + delta) : actual + delta;
    const nuevo = { ...deltaStockRef.current, [productId]: siguiente };
    deltaStockRef.current = nuevo;
    setDeltaStock(nuevo);
  }, []);

  useEffect(() => {
    staffIdRef.current = staffId;
  }, [staffId]);

  useEffect(() => {
    if (!abierto) return;
    setItemsVisibles(items);
    ultimoConfirmadoRef.current = items;
    setStaffId(staffIdInicial);
    setBusqueda("");
    setErrorScan(null);
    setUltimoAgregado(null);
    deltaStockRef.current = {};
    setDeltaStock({});
    setStockBase(
      Object.fromEntries(productos.map((p) => [p.id, p.stockByBranch[branchId] ?? 0])),
    );
    // Solo reinicia al abrir el modal para no pisar escaneos en cola.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [abierto, appointmentId]);

  useEffect(() => {
    if (!abierto || enColaRef.current > 0) return;
    setItemsVisibles(items);
    ultimoConfirmadoRef.current = items;
  }, [abierto, items]);

  useEffect(() => {
    return () => {
      if (flashTimerRef.current) window.clearTimeout(flashTimerRef.current);
    };
  }, []);

  const mostrarExito = useCallback((mensaje: string) => {
    setErrorScan(null);
    setUltimoAgregado(mensaje);
    if (flashTimerRef.current) window.clearTimeout(flashTimerRef.current);
    flashTimerRef.current = window.setTimeout(() => setUltimoAgregado(null), 3500);
  }, []);

  const stockRestante = useCallback(
    (productId: string) => (stockBase[productId] ?? 0) - (deltaStock[productId] ?? 0),
    [stockBase, deltaStock],
  );

  const productosEnCita = useMemo(
    () => itemsVisibles.filter((i) => i.kind === "PRODUCT"),
    [itemsVisibles],
  );

  const totalProductos = useMemo(
    () => productosEnCita.reduce((a, i) => a + i.unitPrice * i.quantity, 0),
    [productosEnCita],
  );

  const unidadesTotales = useMemo(
    () => productosEnCita.reduce((a, i) => a + i.quantity, 0),
    [productosEnCita],
  );

  const productosFiltrados = useMemo(() => {
    const q = normalizar(busqueda);
    if (!q) return productos;
    const palabras = q.split(/\s+/);
    return productos.filter((p) => {
      const pajar = normalizar(
        [p.name, p.brand, p.size, p.barcode, p.sku].filter(Boolean).join(" "),
      );
      return palabras.every((pal) => pajar.includes(pal));
    });
  }, [productos, busqueda]);

  const encolarOperacion = useCallback(
    (tarea: () => Promise<void>) => {
      enColaRef.current += 1;
      setEnCola(enColaRef.current);
      colaRef.current = colaRef.current
        .then(tarea)
        .catch(() => {
          setErrorScan("Ocurrió un error al actualizar la cita. Inténtalo de nuevo.");
        })
        .finally(() => {
          enColaRef.current = Math.max(0, enColaRef.current - 1);
          setEnCola(enColaRef.current);
        });
    },
    [],
  );

  const agregarProducto = useCallback(
    (producto: LookupProducto) => {
      const vendedorId = staffIdRef.current;
      const disponibleLocal = (stockBase[producto.id] ?? 0) - (deltaStockRef.current[producto.id] ?? 0);
      if (disponibleLocal <= 0) {
        setUltimoAgregado(null);
        setErrorScan(`Sin stock disponible de «${producto.name}» en este local.`);
        return;
      }

      const vendedorNombre =
        equipo.find((e) => e.id === vendedorId)?.name ?? null;

      // Actualización optimista inmediata para ráfagas rápidas de la pistola.
      let nuevaCantidadEstimada = 1;
      aplicarDeltaStock(producto.id, 1);
      setItemsVisibles((prev) => {
        const effStaff = vendedorId || null;
        const existente = prev.find(
          (i) =>
            i.kind === "PRODUCT" &&
            i.productId === producto.id &&
            (i.staffId ?? null) === effStaff &&
            i.unitPrice === producto.price,
        );
        if (existente) {
          nuevaCantidadEstimada = existente.quantity + 1;
          return prev.map((i) =>
            i === existente ? { ...i, quantity: i.quantity + 1 } : i,
          );
        }
        return [
          ...prev,
          {
            id: `temp-${producto.id}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            kind: "PRODUCT",
            productId: producto.id,
            name: producto.name,
            quantity: 1,
            unitPrice: producto.price,
            durationMin: null,
            staffId: effStaff,
            staffName: vendedorNombre,
          },
        ];
      });

      mostrarExito(
        `✓ ${producto.name} agregado (${nuevaCantidadEstimada} en la cita · ${formatCOP(producto.price)})`,
      );

      encolarOperacion(async () => {
        const r = await agregarProductoACita(
          appointmentId,
          producto.id,
          1,
          vendedorId || undefined,
        );
        if ("warning" in r) return;
        if (!r.ok) {
          aplicarDeltaStock(producto.id, -1, true);
          setItemsVisibles(ultimoConfirmadoRef.current);
          setUltimoAgregado(null);
          setErrorScan(r.error);
          return;
        }
        ultimoConfirmadoRef.current = r.items;
        onItemsChange(r.items, r.endsAt);
        if (enColaRef.current <= 1) {
          setItemsVisibles(r.items);
        }
      });
    },
    [aplicarDeltaStock, appointmentId, encolarOperacion, equipo, mostrarExito, onItemsChange, stockBase],
  );

  const ajustarCantidad = useCallback(
    (item: ItemDTO, delta: number) => {
      if (item.id.startsWith("temp-") || !item.productId) return;
      const productId = item.productId;
      if (delta > 0 && (stockBase[productId] ?? 0) - (deltaStockRef.current[productId] ?? 0) <= 0) {
        setUltimoAgregado(null);
        setErrorScan(`No quedan más unidades de «${item.name}» en este local.`);
        return;
      }

      setErrorScan(null);
      aplicarDeltaStock(productId, delta);
      setItemsVisibles((prev) =>
        item.quantity + delta <= 0
          ? prev.filter((i) => i.id !== item.id)
          : prev.map((i) =>
              i.id === item.id ? { ...i, quantity: i.quantity + delta } : i,
            ),
      );

      encolarOperacion(async () => {
        const r = await cambiarCantidadProductoCita(appointmentId, item.id, delta);
        if ("warning" in r) return;
        if (!r.ok) {
          aplicarDeltaStock(productId, -delta);
          setItemsVisibles(ultimoConfirmadoRef.current);
          setErrorScan(r.error);
          return;
        }
        ultimoConfirmadoRef.current = r.items;
        onItemsChange(r.items, r.endsAt);
        if (enColaRef.current <= 1) {
          setItemsVisibles(r.items);
        }
      });
    },
    [aplicarDeltaStock, appointmentId, encolarOperacion, onItemsChange, stockBase],
  );

  const quitar = useCallback(
    (item: ItemDTO) => {
      if (item.id.startsWith("temp-")) return;
      const productId = item.productId;
      setErrorScan(null);
      if (productId) {
        aplicarDeltaStock(productId, -item.quantity);
      }
      setItemsVisibles((prev) => prev.filter((i) => i.id !== item.id));

      encolarOperacion(async () => {
        const r = await quitarItemCita(appointmentId, item.id);
        if ("warning" in r) return;
        if (!r.ok) {
          if (productId) {
            aplicarDeltaStock(productId, item.quantity);
          }
          setItemsVisibles(ultimoConfirmadoRef.current);
          setErrorScan(r.error);
          return;
        }
        ultimoConfirmadoRef.current = r.items;
        onItemsChange(r.items, r.endsAt);
        if (enColaRef.current <= 1) {
          setItemsVisibles(r.items);
        }
      });
    },
    [aplicarDeltaStock, appointmentId, encolarOperacion, onItemsChange],
  );

  const buscarPorCodigo = useCallback(
    (raw: string) => {
      const code = raw.trim();
      if (!code) return false;
      const codeLower = code.toLowerCase();
      const encontrado = productos.find(
        (p) =>
          p.barcode === code ||
          (p.sku != null && p.sku.trim().toLowerCase() === codeLower),
      );
      if (!encontrado) {
        setUltimoAgregado(null);
        setErrorScan(`No existe ningún producto con el código «${code}».`);
        return false;
      }
      agregarProducto(encontrado);
      return true;
    },
    [agregarProducto, productos],
  );

  usePistolaBarras({
    activo: abierto,
    onScan: buscarPorCodigo,
    onClearInputBurst: (rafaga) => {
      setBusqueda((prev) => (prev.endsWith(rafaga) ? prev.slice(0, -rafaga.length) : ""));
    },
  });

  if (!abierto) return null;

  return (
    <div
      role="presentation"
      onClick={onClose}
      className="fixed inset-0 z-[80] flex items-center justify-center bg-ink/60 p-4"
    >
      <CerrarConEscape onCerrar={onClose} />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Añadir productos a la cita"
        onClick={(e) => e.stopPropagation()}
        className="admin-card flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden bg-paper shadow-2xl"
      >
        {/* Cabecera */}
        <div className="flex items-start justify-between gap-4 border-b border-stone bg-white px-6 py-4">
          <div>
            <p className="admin-kicker mb-1">Venta en cita</p>
            <h2 className="font-display text-xl font-bold text-ink">Añadir productos</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-stone text-ink transition-colors hover:border-marea"
          >
            ✕
          </button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
          {/* Banner pistola lectora */}
          <div className="space-y-3 rounded-[6px] border-[1.5px] border-[#9ee5e7] bg-[#effbfb] px-4 py-3.5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 text-sm font-medium text-[#0f3236]">
                <span className="relative flex h-2.5 w-2.5 shrink-0" aria-hidden="true">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#278e95] opacity-75" />
                  <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#1c6f75]" />
                </span>
                <IconoBarras className="h-5 w-5 shrink-0 text-[#1c6f75]" />
                <span>
                  Pistola lectora lista: pasa el código de barras del producto para agregarlo al
                  instante.
                </span>
              </div>
              {enCola > 0 && (
                <span className="text-xs font-medium text-[#1c6f75]">Sincronizando…</span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <label htmlFor="vendedora-modal-productos" className="text-xs font-semibold text-[#155257]">
                Vendió:
              </label>
              <select
                id="vendedora-modal-productos"
                value={staffId}
                onChange={(e) => setStaffId(e.target.value)}
                className="admin-control !min-h-[34px] w-auto min-w-[12rem] bg-white px-2.5 py-1 text-xs"
              >
                <option value="">Sin asignar (profesional de la cita)</option>
                {equipo.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Feedback en vivo de escaneo / errores */}
          {ultimoAgregado && (
            <div
              role="status"
              aria-live="polite"
              className="rounded-[6px] border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm font-medium text-emerald-800"
            >
              {ultimoAgregado}
            </div>
          )}
          {errorScan && (
            <div
              role="alert"
              className="rounded-[6px] border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700"
            >
              {errorScan}
            </div>
          )}

          {/* Sección A: Productos agregados */}
          <section>
            <div className="mb-2 flex items-center justify-between gap-2">
              <h3 className="text-xs font-semibold tracking-[0.1em] text-muted uppercase">
                Productos agregados a la cita ({unidadesTotales})
              </h3>
              {productosEnCita.length > 0 && (
                <span className="text-xs font-semibold text-ink tabular-nums">
                  {formatCOP(totalProductos)}
                </span>
              )}
            </div>

            {productosEnCita.length === 0 ? (
              <div className="rounded-[6px] border border-dashed border-stone bg-white px-4 py-6 text-center text-sm text-muted">
                Aún no has agregado productos. Escanea uno con la pistola o elígelo abajo.
              </div>
            ) : (
              <ul className="divide-y divide-stone rounded-[6px] border border-stone bg-white">
                {productosEnCita.map((it) => {
                  const temporal = it.id.startsWith("temp-");
                  const restante = it.productId ? stockRestante(it.productId) : 0;
                  return (
                    <li key={it.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-ink">{it.name}</p>
                        <p className="text-xs text-muted">
                          {formatCOP(it.unitPrice)} c/u
                          {it.staffName && <> · vendió {it.staffName}</>}
                        </p>
                      </div>
                      <div className="flex shrink-0 items-center gap-3">
                        <div className="inline-flex items-center rounded-[3px] border border-stone bg-white">
                          <button
                            type="button"
                            disabled={temporal}
                            aria-label={`Quitar una unidad de ${it.name}`}
                            onClick={() => ajustarCantidad(it, -1)}
                            className="flex h-8 w-8 items-center justify-center text-sm font-bold text-ink hover:bg-cream disabled:opacity-40"
                          >
                            −
                          </button>
                          <span className="min-w-[2rem] px-1 text-center text-sm font-semibold text-ink tabular-nums">
                            {it.quantity}
                          </span>
                          <button
                            type="button"
                            disabled={temporal || restante <= 0}
                            aria-label={`Agregar una unidad de ${it.name}`}
                            onClick={() => ajustarCantidad(it, 1)}
                            className="flex h-8 w-8 items-center justify-center text-sm font-bold text-ink hover:bg-cream disabled:opacity-40"
                          >
                            +
                          </button>
                        </div>
                        <span className="w-24 text-right text-sm font-semibold text-ink tabular-nums">
                          {formatCOP(it.unitPrice * it.quantity)}
                        </span>
                        <button
                          type="button"
                          disabled={temporal}
                          onClick={() => quitar(it)}
                          className="text-xs text-clay underline underline-offset-2 hover:text-marea disabled:opacity-40"
                        >
                          Quitar
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          {/* Sección B: Búsqueda manual */}
          <section>
            <label
              htmlFor="buscar-producto-modal"
              className="mb-2 block text-xs font-semibold tracking-[0.1em] text-muted uppercase"
            >
              Elegir manualmente buscando por nombre
            </label>
            <input
              id="buscar-producto-modal"
              type="search"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && busqueda.trim()) {
                  const ok = buscarPorCodigo(busqueda);
                  if (ok) {
                    e.preventDefault();
                    setBusqueda("");
                  }
                }
              }}
              placeholder="Buscar producto por nombre, marca o código…"
              className="admin-control mb-3 w-full px-3.5 py-2.5 text-sm placeholder:text-clay"
            />

            <div className="max-h-64 overflow-y-auto rounded-[6px] border border-stone bg-white">
              {productosFiltrados.length === 0 ? (
                <p className="px-4 py-6 text-center text-sm text-muted">
                  Ningún producto coincide con «{busqueda}».
                </p>
              ) : (
                <ul className="divide-y divide-stone/70">
                  {productosFiltrados.map((p) => {
                    const disp = stockRestante(p.id);
                    const sub = [p.brand, p.size].filter(Boolean).join(" · ");
                    return (
                      <li
                        key={p.id}
                        className="flex items-center justify-between gap-3 px-4 py-2.5 hover:bg-[#effbfb]"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <Thumb src={p.imageUrl} alt={p.name} fallback="🧴" />
                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium text-ink">{p.name}</p>
                            <p className="truncate text-xs text-muted">
                              {sub ? `${sub} · ` : ""}
                              <span className="font-mono">{p.barcode}</span>
                            </p>
                          </div>
                        </div>
                        <div className="flex shrink-0 items-center gap-3">
                          <div className="text-right">
                            <p className="text-sm font-semibold text-ink tabular-nums">
                              {formatCOP(p.price)}
                            </p>
                            <p
                              className={`text-[11px] font-medium ${
                                disp <= 0
                                  ? "text-red-600"
                                  : disp < 5
                                    ? "text-amber-700"
                                    : "text-muted"
                              }`}
                            >
                              {disp > 0 ? `${disp} disp.` : "Sin stock"}
                            </p>
                          </div>
                          <button
                            type="button"
                            disabled={disp <= 0}
                            onClick={() => agregarProducto(p)}
                            className="btn btn-outline btn-sm whitespace-nowrap"
                          >
                            + Agregar
                          </button>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </section>
        </div>

        {/* Pie */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-stone bg-white px-6 py-4">
          <p className="text-sm text-muted">
            {unidadesTotales} {unidadesTotales === 1 ? "producto" : "productos"} ·{" "}
            <strong className="text-ink tabular-nums">{formatCOP(totalProductos)}</strong>
          </p>
          <button
            type="button"
            onClick={onClose}
            className="btn btn-primary px-6 py-2.5 text-sm"
          >
            Listo
          </button>
        </div>
      </div>
    </div>
  );
}
