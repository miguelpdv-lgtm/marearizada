"use client";

import { useCallback, useEffect, useRef, useState, useTransition, type FormEvent } from "react";

import Image from "next/image";
import { Isotipo } from "@/components/brand/Marca";
import { Categorias } from "@/components/brand/Categorias";
import { agrupar, grupoServicio } from "@/lib/grupos";
import { formatCOP } from "@/lib/format";
import {
  crearReserva,
  obtenerDiasConCupo,
  obtenerHoras,
  proximoCupo,
  revisarCupon,
  soltarReserva,
  type ResultadoCupon,
  type ResultadoReserva,
} from "./actions";
import { etiquetaFecha, hora12 } from "./fechas";
import { PagoAbono } from "./PagoAbono";
import type { ResumenCita } from "./resumen";
import { TarjetaConfirmada } from "./TarjetaConfirmada";

export type Servicio = {
  id: string;
  name: string;
  tagline: string | null;
  durationMin: number;
  price: number;
  priceFrom: boolean;
  hidePrice: boolean;
  /** Promoción automática vigente, si la hay. */
  promo: { etiqueta: string; precioFinal: number } | null;
};

export type Linea = {
  id: string;
  name: string;
  description: string | null;
  variante: "salon" | "nails";
  /** Rizos pide el patrón; Nails no. */
  pidePatron: boolean;
  servicios: Servicio[];
};

export type Profesional = {
  id: string;
  name: string;
  specialty: string;
  imageUrl: string | null;
  servicios: string[];
};

type Sede = { id: string; name: string; address: string; whatsapp: string | null };

const pasos = ["Línea", "Servicio", "Profesional", "Día y hora", "Tus datos", "Pago"];
/** "" = cualquiera disponible. */
const CUALQUIERA = "";

function profesionalesParaServicio(equipo: Profesional[], serviceId: string) {
  const asignados = equipo.filter(p => p.servicios.includes(serviceId));
  // La agenda recurre al equipo de la sede si el servicio no tiene asignaciones.
  return asignados.length ? asignados : equipo;
}

const PATRONES = [
  { valor: "NO_SE", label: "No lo sé" },
  { valor: "ONDULADO", label: "Ondulado (2A a 2C)" },
  { valor: "RIZADO", label: "Rizado (3A a 3C)" },
  { valor: "CRESPO", label: "Afro o coily (4A a 4C)" },
] as const;

const DIAS_VISIBLES = 7;

/** "2026-11-10" → { corto: "lun", numero: 10 } en hora local del día. */
function partesDia(fecha: string) {
  const [a, m, d] = fecha.split("-").map(Number);
  const dt = new Date(Date.UTC(a, m - 1, d));
  return { corto: ["dom", "lun", "mar", "mié", "jue", "vie", "sáb"][dt.getUTCDay()], numero: d };
}

const capital = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);

export function ReservaFlow({
  hoy,
  maxDias,
  sede,
  lineas,
  equipo,
  servicioInicial,
  agendaInicial,
  prueba,
  hayCupones = false,
}: {
  hoy: string;
  maxDias: number;
  sede: Sede;
  lineas: Linea[];
  equipo: Profesional[];
  agendaInicial?: string;
  prueba: boolean;
  servicioInicial?: string;
  hayCupones?: boolean;
}) {
  const inicial = servicioInicial
    ? lineas.find((l) => l.servicios.some((s) => s.id === servicioInicial))
    : lineas.length === 1
      ? lineas[0]
      : undefined;

  const agendaValida = lineas.some(l => l.variante === agendaInicial);
  const pasoInicial = inicial || agendaValida ? 2 : 1;
  const [paso, setPaso] = useState(servicioInicial && inicial ? 3 : pasoInicial);
  const [proximos, setProximos] = useState<Record<string, string>>({});
  const [agenda, setAgenda] = useState(
    inicial?.variante ?? lineas.find(l => l.variante === agendaInicial)?.variante ?? lineas[0].variante,
  );
  const [categoria, setCategoria] = useState("");
  const [semana, setSemana] = useState(0);
  const [intento, reintentar] = useState(0);
  const [direccion, setDireccion] = useState<"next" | "prev">("next");
  const [lineaId, setLineaId] = useState<string | null>(inicial?.id ?? null);
  const [serviceId, setServiceId] = useState<string | null>(servicioInicial && inicial ? servicioInicial : null);
  const [staffId, setStaffId] = useState<string>(CUALQUIERA);
  const [dias, setDias] = useState<Record<string, number> | null>(null);
  const [horario, setHorario] = useState<{ dia: string | null; hora: string | null }>({ dia: null, hora: null });
  const [horas, setHoras] = useState<string[] | null>(null);
  const [datos, setDatos] = useState({ nombre: "", celular: "", correo: "", patron: "NO_SE", notas: "", primera: false });
  const [error, setError] = useState<{ campo?: string; texto: string } | null>(null);
  /** Reserva creada que espera el pago (paso 6). */
  const [reserva, setReserva] = useState<Extract<ResultadoReserva, { ok: true }> | null>(null);
  const [confirmada, setConfirmada] = useState<ResumenCita | null>(null);
  const [enviando, enviar] = useTransition();
  const [cupon, setCupon] = useState({ abierto: false, texto: "" });
  const [cuponOk, setCuponOk] = useState<Extract<ResultadoCupon, { ok: true }> | null>(null);
  const [cuponError, setCuponError] = useState<string | null>(null);
  const [revisando, revisar] = useTransition();
  const titulo = useRef<HTMLHeadingElement>(null);

  const linea = lineas.find((l) => l.id === lineaId) ?? null;
  const servicio = linea?.servicios.find((s) => s.id === serviceId) ?? null;
  const profesionales = servicio ? profesionalesParaServicio(equipo, servicio.id) : equipo;
  const profesional = staffId ? equipo.find((p) => p.id === staffId) ?? null : null;
  const { dia, hora } = horario;
  const agendas = [...new Set(lineas.map(l => l.variante))];
  const grupos = agrupar(lineas.filter(l => l.variante === agenda)
    .flatMap(l => l.servicios.map(s => ({ l, s }))), ({ l, s }) => grupoServicio(l.name, s.name));
  const activo = grupos.find(g => g.nombre === categoria) ??
    grupos.find(g => g.lista.some(({s}) => s.id === serviceId)) ??
    grupos.find(g => g.nombre === "Cortes") ?? grupos[0];
  const inicio = new Date(hoy + "T12:00:00Z");
  inicio.setUTCDate(inicio.getUTCDate() + semana * DIAS_VISIBLES);
  const desde = inicio.toISOString().slice(0, 10);
  const maxConsulta = Math.min(DIAS_VISIBLES, maxDias - semana * DIAS_VISIBLES);

  const ir = useCallback((n: number, dir: "next" | "prev") => {
    if (n === 4) {
      setDias(null);
      setHoras(null);
    }
    setDireccion(dir);
    setPaso(n);
    setError(null);
    window.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }, []);

  // Al cambiar de pantalla el foco va al título (lectores de pantalla); no al cargar.
  const primeraPantalla = useRef(true);
  useEffect(() => {
    if (primeraPantalla.current) {
      primeraPantalla.current = false;
      return;
    }
    titulo.current?.focus({ preventScroll: true });
  }, [paso]);

  useEffect(() => {
    if (paso !== 4 || !serviceId) return;
    let vivo = true;
    setDias(null);
    setHoras(null);
    obtenerDiasConCupo(sede.id, serviceId, desde, maxConsulta, staffId || null).then(r => {
      if (!vivo) return;
      setDias(r);
      setHorario(actual => {
        if (actual.dia && r[actual.dia] > 0) return actual;
        return { dia: Object.keys(r).sort().find(f => r[f] > 0) ?? null, hora: null };
      });
    }).catch(() => {
      if (vivo) setError({ texto: "No pudimos consultar la agenda." });
    });
    return () => { vivo = false; };
  }, [paso, serviceId, staffId, sede.id, desde, maxConsulta, intento]);

  useEffect(() => {
    if (paso !== 4 || !serviceId || !dia || !dias?.[dia]) return;
    let vivo = true;
    setHoras(null);
    obtenerHoras(sede.id, serviceId, dia, staffId || null).then(r => {
      if (!vivo) return;
      setHoras(r);
      setHorario(actual => actual.dia === dia && actual.hora && !r.includes(actual.hora)
        ? { dia, hora: null }
        : actual);
    }).catch(() => {
      if (vivo) setError({ texto: "No pudimos consultar los horarios." });
    });
    return () => { vivo = false; };
  }, [paso, serviceId, dia, dias, staffId, sede.id]);

  function actualizarDisponibilidad() {
    setHoras(null);
    setDias(null);
    setError(null);
  }

  function cambiarSemana(n: number) {
    setSemana(n);
    setHorario({ dia: null, hora: null });
    actualizarDisponibilidad();
  }

  const reservar = (e: FormEvent) => {
    e.preventDefault();
    if (enviando || !servicio || !dia || !hora) return;
    setError(null);
    enviar(async () => {
      const r = await crearReserva({
        branchId: sede.id,
        serviceId: servicio.id,
        staffId: staffId || undefined,
        fecha: dia,
        hora,
        clientName: datos.nombre,
        clientPhone: datos.celular,
        clientEmail: datos.correo,
        notes: datos.notas || undefined,
        firstVisit: datos.primera,
        curlType: linea?.pidePatron ? (datos.patron as "NO_SE" | "ONDULADO" | "RIZADO" | "CRESPO") : undefined,
        cupon: cuponOk ? cupon.texto : undefined,
      });
      if (r.ok) {
        if (r.pago) {
          setReserva(r);
          ir(6, "next");
        } else setConfirmada(r.resumen);
        return;
      }
      if (r.campo === "cupon") {
        setCuponOk(null);
        setCuponError(r.error);
        return;
      }
      if (r.error.startsWith("Justo acaban de tomar")) {
        setHorario(actual => ({ ...actual, hora: null }));
        ir(4, "prev");
      }
      setError({ campo: r.campo, texto: r.error });
    });
  };

  /** Desde el pago, volver a otro paso: suelta el cupo apartado. */
  const salirDelPago = (n: number) => {
    if (reserva) {
      void soltarReserva(reserva.codigo, reserva.token);
      if (reserva.pago && new Date(reserva.pago.venceEn) <= new Date()) {
        setHorario(actual => ({ ...actual, hora: null }));
        n = Math.min(n, 4);
      }
    }
    setReserva(null);
    ir(n, "prev");
  };

  const reiniciar = () => {
    setReserva(null);
    setConfirmada(null);
    setCuponError(null);
    setCategoria("");
    setLineaId(lineas.length === 1 ? lineas[0].id : null);
    setServiceId(null);
    setStaffId(CUALQUIERA);
    setDatos({ nombre: "", celular: "", correo: "", patron: "NO_SE", notas: "", primera: false });
    setCupon({ abierto: false, texto: "" });
    setCuponOk(null);
    cambiarSemana(0);
    ir(1, "prev");
  };

  const errorDe = (campo: string) => (error?.campo === campo ? error.texto : null);
  const precio = servicio && (cuponOk?.precioFinal ?? servicio.promo?.precioFinal ?? servicio.price);
  const horarioDisponible = !!(dia && hora && dias?.[dia] && horas?.includes(hora));
  function elegirProfesional(id: string) {
    setStaffId(id);
    ir(4, "next");
  }

  useEffect(() => {
    if (paso !== 3 || !serviceId) return;
    let vivo = true;
    setProximos({});
    for (const persona of profesionalesParaServicio(equipo, serviceId)) {
      proximoCupo(sede.id, serviceId, persona.id, hoy).then(cupo => {
        if (!vivo) return;
        const texto = cupo ? etiquetaFecha(cupo.fecha) + " · " + hora12(cupo.hora) : "Sin cupos próximos";
        setProximos(prev => ({ ...prev, [persona.id]: texto }));
      }).catch(() => {
        if (vivo) setProximos(prev => ({ ...prev, [persona.id]: "Consultar horarios" }));
      });
    }
    return () => { vivo = false; };
  }, [paso, serviceId, sede.id, equipo, hoy]);

  if (confirmada) {
    return <div className="rf"><TarjetaConfirmada resumen={confirmada} onOtra={reiniciar} /></div>;
  }

  return (
    <div className={`rf rf-booking${agenda === "nails" ? " rf--nails" : ""}`}>
      <div className="rf-wrap">
        <div className="rf-bar">
          {paso > 1 && <button type="button" className="rf-back" disabled={enviando}
            onClick={() => paso === 6 ? salirDelPago(5) : ir(paso - 1, "prev")}>Anterior</button>}
          <span className="rf-count">Paso {paso} de {pasos.length} · {pasos[paso - 1]}</span>
        </div>
        <ol className="booking-progress">
          {pasos.map((nombre,i) => <li key={nombre} aria-current={paso === i+1 ? "step" : undefined}>
            <button type="button" disabled={i+1 >= paso || enviando}
              onClick={() => paso === 6 ? salirDelPago(i+1) : ir(i+1,"prev")}>{nombre}</button>
          </li>)}
        </ol>
        <div className={`booking-grid booking-step-${paso}`}>
        <section key={paso} className={`rf-screen ${direccion === "prev" ? "rf-in-prev" : "rf-in-next"}`} aria-live="polite">
          {paso === 1 && <>
            <h1 ref={titulo} tabIndex={-1}>¿Qué te gustaría cuidar hoy?</h1>
            <p className="rf-lead">Agenda un solo servicio en línea. En el salón puedes sumar servicios de uñas y de cabello según la disponibilidad del equipo.</p>
            <div className="rf-choices">
              {agendas.map(a => (
                <button type="button" key={a} className={`rf-choice rf-choice--line rf-choice--${a}`}
                  aria-pressed={!!servicio && linea?.variante === a}
                  onClick={() => {
                    setAgenda(a);
                    setCategoria("");
                    ir(2, "next");
                  }}>
                  <Isotipo variante={a} />
                  <span><b>{a === "salon" ? "Cabello" : "Uñas y belleza"}</b>
                    <small>{lineas.filter(l => l.variante === a).map(l => l.name).join(" · ")}</small>
                  </span>
                  <i className="rf-go" aria-hidden="true" />
                </button>
              ))}
            </div>
          </>}

          {paso === 2 && <>
            <h1 ref={titulo} tabIndex={-1}>Elige un servicio</h1>
            <p className="rf-lead">Tu reserva incluye un servicio. Si necesitas más, puedes añadir servicios de uñas y cabello en el salón según disponibilidad.</p>
            <div className="booking-services">
              <Categorias grupos={grupos.map(g => ({ nombre: g.nombre, cantidad: g.lista.length }))}
                activa={activo.nombre} elegir={setCategoria} />
              <div className="rf-choices">
                {activo.lista.map(({ l,s }) => <button key={s.id} type="button" className="rf-choice"
                  aria-pressed={serviceId === s.id} onClick={() => {
                    if (serviceId === s.id) return ir(3, "next");
                    setLineaId(l.id);
                    setServiceId(s.id);
                    if (staffId && !profesionalesParaServicio(equipo, s.id).some(p => p.id === staffId)) {
                      setStaffId(CUALQUIERA);
                    }
                    setCupon({ abierto: false, texto: "" });
                    setCuponOk(null);
                    setCuponError(null);
                    ir(3, "next");
                  }}>
                  <span><b>{s.name}</b>{s.tagline && <small>{s.tagline}</small>}
                    <span className="rf-meta">{s.durationMin} min
                      {!s.hidePrice && s.price > 0 && <> · {s.priceFrom && "Desde "}{s.promo && <s>{formatCOP(s.price)}</s>} {formatCOP(s.promo?.precioFinal ?? s.price)} {s.promo?.etiqueta}</>}
                    </span>
                  </span>
                </button>)}
              </div>
            </div>
          </>}

          {paso === 3 && servicio && (
            <>
              <h1 ref={titulo} tabIndex={-1}>¿Con quién quieres tu cita?</h1>
              <div className="rf-pros">
                <button type="button" className="rf-pro rf-pro--any" onClick={() => elegirProfesional(CUALQUIERA)}>
                  <Isotipo variante={agenda} />
                  <span><b>Cualquiera disponible</b><small>Ver todos los horarios</small></span>
                </button>
                {profesionales.map(persona => (
                  <button type="button" className="rf-pro" key={persona.id}
                    aria-pressed={staffId === persona.id} onClick={() => elegirProfesional(persona.id)}>
                    {persona.imageUrl ? <Image unoptimized width={320} height={400} src={persona.imageUrl} alt="" /> :
                      <span className="rf-sinfoto">{persona.name.charAt(0)}</span>}
                    <span className="rf-cap">
                      <b>{persona.name}</b>
                      <small>{persona.specialty}</small>
                      <span className="rf-meta">{proximos[persona.id] ?? "Buscando próximo cupo…"}</span>
                    </span>
                  </button>
                ))}
              </div>
            </>
          )}

          {paso === 4 && servicio && (
            <>
              <h1 ref={titulo} tabIndex={-1}>Elige día y hora</h1>
              <p className="rf-lead">Horarios en hora de Colombia.</p>
              <div className="booking-week">
                <button type="button" disabled={!semana} onClick={() => cambiarSemana(semana-1)} aria-label="Semana anterior">←</button>
                <strong>{capital(etiquetaFecha(desde))}</strong>
                <button type="button" disabled={(semana+1)*7 >= maxDias} onClick={() => cambiarSemana(semana+1)} aria-label="Semana siguiente">→</button>
              </div>
              {error && !error.campo && <p className="rf-err">{error.texto} <button type="button" onClick={() => { setError(null); reintentar(i => i+1); }}>Reintentar</button></p>}
              {dias === null ? (
                <p className="rf-loading">Buscando los días con cupo…</p>
              ) : Object.values(dias).every((n) => n === 0) ? (
                <p className="rf-empty">
                  No hay cupos en estas fechas. Prueba otra semana o cambia de profesional.
                </p>
              ) : (
                <>
                  <div className="rf-days" role="group" aria-label="Días">
                    {Object.keys(dias)
                      .sort()
                      .map((f) => {
                        const n = dias[f];
                        const { corto, numero } = partesDia(f);
                        return (
                          <button
                            key={f}
                            type="button"
                            className="rf-day"
                            aria-pressed={dia === f}
                            disabled={n === 0}
                            aria-label={`${capital(etiquetaFecha(f))}, ${n ? `${n} cupos` : "sin cupos"}`}
                            onClick={() => {
                              if (dia === f) return;
                              setHoras(null);
                              setHorario({ dia: f, hora: null });
                            }}
                          >
                            <span>{corto}</span>
                            <b>{numero}</b>
                            <small>{n ? `${n} cupos` : "Sin cupos"}</small>
                          </button>
                        );
                      })}
                  </div>
                  {dia && (
                    <div className="rf-slots-box">
                      <h2 className="rf-when">{capital(etiquetaFecha(dia))}</h2>
                      {horas === null ? (
                        <p className="rf-loading">Cargando horarios…</p>
                      ) : horas.length === 0 ? (
                        <p className="rf-empty">Ese día ya no quedan horarios. Elige otro.</p>
                      ) : (
                        (
                          [
                            ["Mañana", horas.filter((h) => h < "12:00")],
                            ["Tarde", horas.filter((h) => h >= "12:00")],
                          ] as const
                        )
                          .filter(([, lista]) => lista.length > 0)
                          .map(([nombre, lista]) => (
                            <div key={nombre} className="rf-group">
                              <h3>{nombre}</h3>
                              <div className="rf-slots">
                                {lista.map((h) => (
                                  <button
                                    key={h}
                                    type="button"
                                    className="rf-slot"
                                    aria-pressed={hora === h}
                                    onClick={() => {
                                      setHorario({ dia, hora: h });
                                      ir(5, "next");
                                    }}
                                  >
                                    {hora12(h)}
                                  </button>
                                ))}
                              </div>
                            </div>
                          ))
                      )}
                    </div>
                  )}
                </>
              )}
            </>
          )}

          {paso === 5 && servicio && dia && hora && (
            <>
              <h1 ref={titulo} tabIndex={-1}>Tus datos</h1>
              {prueba && <p className="rf-note">Pago en modo de prueba. Al continuar se apartará un horario en la agenda, sin cobro real.</p>}
              <form className="rf-form" onSubmit={reservar} noValidate>
                <div className="rf-field rf-full">
                  <label htmlFor="rf-nombre">Nombre y apellido</label>
                  <input
                    id="rf-nombre"
                    className="rf-input"
                    autoComplete="name"
                    value={datos.nombre}
                    aria-invalid={Boolean(errorDe("clientName"))}
                    onChange={(e) => setDatos({ ...datos, nombre: e.target.value })}
                  />
                  {errorDe("clientName") && <span className="rf-err">{errorDe("clientName")}</span>}
                </div>
                <div className="rf-field">
                  <label htmlFor="rf-celular">Celular</label>
                  <input
                    id="rf-celular"
                    className="rf-input"
                    type="tel"
                    autoComplete="tel"
                    value={datos.celular}
                    aria-invalid={Boolean(errorDe("clientPhone"))}
                    onChange={(e) => setDatos({ ...datos, celular: e.target.value })}
                  />
                  {errorDe("clientPhone") && <span className="rf-err">{errorDe("clientPhone")}</span>}
                </div>
                <div className="rf-field">
                  <label htmlFor="rf-correo">Correo electrónico</label>
                  <input
                    id="rf-correo"
                    className="rf-input"
                    type="email"
                    autoComplete="email"
                    value={datos.correo}
                    aria-invalid={Boolean(errorDe("clientEmail"))}
                    onChange={(e) => setDatos({ ...datos, correo: e.target.value })}
                  />
                  {errorDe("clientEmail") && <span className="rf-err">{errorDe("clientEmail")}</span>}
                </div>
                {linea?.pidePatron && (
                  <div className="rf-field">
                    <label htmlFor="rf-patron">
                      Tu patrón de rizo <em>(opcional)</em>
                    </label>
                    <select
                      id="rf-patron"
                      className="rf-input"
                      value={datos.patron}
                      onChange={(e) => setDatos({ ...datos, patron: e.target.value })}
                    >
                      {PATRONES.map((p) => (
                        <option key={p.valor} value={p.valor}>
                          {p.label}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
                <div className={`rf-field ${linea?.pidePatron ? "" : "rf-full"}`}>
                  <label htmlFor="rf-notas">
                    ¿Algo que debamos saber? <em>(opcional)</em>
                  </label>
                  <textarea
                    id="rf-notas"
                    className="rf-input"
                    rows={2}
                    value={datos.notas}
                    onChange={(e) => setDatos({ ...datos, notas: e.target.value })}
                  />
                </div>
                <label className="rf-check rf-full">
                  <input
                    type="checkbox"
                    checked={datos.primera}
                    onChange={(e) => setDatos({ ...datos, primera: e.target.checked })}
                  />
                  Es mi primera vez en Marea Rizada
                </label>
                {hayCupones && servicio && (
                  <div className="rf-cupon rf-full">
                    {cuponOk ? (
                      <p className="rf-cupon-ok">
                        Cupón <b>{cupon.texto.toUpperCase()}</b> aplicado ({cuponOk.etiqueta}): pagas{" "}
                        <b>{formatCOP(cuponOk.precioFinal)}</b> en lugar de {formatCOP(servicio.price)}.{" "}
                        <button
                          type="button"
                          className="rf-link"
                          onClick={() => {
                            setCuponOk(null);
                            setCupon({ abierto: true, texto: "" });
                          }}
                        >
                          Quitar
                        </button>
                      </p>
                    ) : !cupon.abierto ? (
                      <button type="button" className="rf-link" onClick={() => setCupon({ ...cupon, abierto: true })}>
                        ¿Tienes un cupón?
                      </button>
                    ) : (
                      <div className="rf-field">
                        <label htmlFor="rf-cupon">Cupón</label>
                        <div className="rf-cupon-fila">
                          <input
                            id="rf-cupon"
                            className="rf-input"
                            autoCapitalize="characters"
                            autoComplete="off"
                            value={cupon.texto}
                            aria-invalid={Boolean(cuponError)}
                            onChange={(e) => {
                              setCupon({ ...cupon, texto: e.target.value });
                              setCuponError(null);
                            }}
                          />
                          <button
                            type="button"
                            className="rf-btn rf-btn--outline"
                            disabled={revisando || !cupon.texto.trim()}
                            onClick={() =>
                              revisar(async () => {
                                const r = await revisarCupon(servicio.id, cupon.texto);
                                if (r.ok) setCuponOk(r);
                                else setCuponError(r.error);
                              })
                            }
                          >
                            {revisando ? "Revisando…" : "Aplicar"}
                          </button>
                        </div>
                        {cuponError && <span className="rf-err">{cuponError}</span>}
                      </div>
                    )}
                  </div>
                )}
                <div className="rf-note rf-full">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <rect x="3" y="5" width="18" height="14" rx="2" />
                    <path d="M3 7l9 6 9-6" />
                  </svg>
                  <span>
                    {(servicio.promo?.precioFinal ?? servicio.price) > 0
                      ? "Para confirmar la cita pagas un abono en línea. Al aprobarse, te llega la confirmación a este correo con la fecha, la hora y cómo llegar."
                      : "Te enviaremos la confirmación de tu cita a este correo, con la fecha, la hora y cómo llegar al salón."}
                  </span>
                </div>
                {error && !error.campo && <p className="rf-err rf-full">{error.texto}</p>}
                <div className="rf-full">
                  <button type="submit" className="rf-btn rf-btn--full" disabled={enviando}>
                    {enviando
                      ? "Apartando tu cupo…"
                      : (servicio.promo?.precioFinal ?? servicio.price) > 0
                        ? "Continuar al pago"
                        : "Agendar cita"}
                  </button>
                </div>
              </form>
            </>
          )}

          {paso === 6 && reserva?.pago && (
            <PagoAbono
              codigo={reserva.codigo}
              token={reserva.token}
              resumen={reserva.resumen}
              pago={reserva.pago}
              titulo={titulo}
              onConfirmada={(r) => {
                setReserva(null);
                setConfirmada(r);
              }}
              onVolver={() => salirDelPago(5)}
            />
          )}
        </section>
        {paso >= 3 && paso < 6 && <aside className="booking-summary" aria-label="Resumen de la cita">
          <h2>Tu cita</h2>
          <p className="booking-location">{sede.name} · {sede.address}</p>
          <div aria-live="polite">
            {servicio ? <>
              <b>{servicio.name}</b>
              <p>{servicio.durationMin} min{paso >= 4 && " · " + (profesional?.name ?? "Cualquiera disponible")}</p>
              {paso >= 4 && horarioDisponible && dia && hora && <p>{capital(etiquetaFecha(dia))} · {hora12(hora)}</p>}
              {!servicio.hidePrice && precio != null && precio > 0 && <strong>{servicio.priceFrom && "Desde "}{formatCOP(precio)}</strong>}
            </> : <p>Selecciona un servicio para consultar horarios.</p>}
          </div>
          <p>Agendas un solo servicio. En el salón puedes sumar servicios de uñas y cabello según disponibilidad.</p>
        </aside>}
        </div>
      </div>

    </div>
  );
}
