"use client";

import { useEffect, useRef } from "react";

export type EstadoBufferPistola = {
  texto: string;
  primerMs: number;
  ultimoMs: number;
  enCampoTexto: boolean;
};

export type ResultadoTeclaPistola = {
  estado: EstadoBufferPistola;
  codigoEscaneado: string | null;
  consumirEvento: boolean;
  /** Cuando la pistola disparó mientras un input de texto tenía foco,
   * indica el texto escaneado que pudo haberse escrito dentro del campo. */
  textoEnCampo: string | null;
};

export const ESTADO_PISTOLA_INICIAL: EstadoBufferPistola = {
  texto: "",
  primerMs: 0,
  ultimoMs: 0,
  enCampoTexto: false,
};

/**
 * Lógica pura del detector de ráfagas HID (pistola USB tipo keyboard-wedge).
 * Una persona rara vez escribe 8+ teclas seguidas a < 55 ms entre tecla y tecla
 * seguidas inmediatamente de Enter/Tab.
 */
export function procesarTeclaPistola(
  prev: EstadoBufferPistola,
  params: {
    key: string;
    timestamp: number;
    enCampoTexto: boolean;
    esSelect: boolean;
    minLength?: number;
    minLengthEnCampo?: number;
    maxIntervalMs?: number;
  },
): ResultadoTeclaPistola {
  const minLength = params.minLength ?? 6;
  const minLengthEnCampo = params.minLengthEnCampo ?? 8;
  const maxIntervalMs = params.maxIntervalMs ?? 55;
  const delta = prev.ultimoMs > 0 ? params.timestamp - prev.ultimoMs : Infinity;

  if (params.key === "Enter" || params.key === "Tab") {
    const largo = prev.texto.length;
    const umbral = prev.enCampoTexto ? minLengthEnCampo : minLength;
    const duracion = prev.ultimoMs - prev.primerMs;
    const esRafaga =
      largo >= umbral &&
      delta <= maxIntervalMs + 30 &&
      duracion <= largo * maxIntervalMs;

    if (esRafaga) {
      return {
        estado: ESTADO_PISTOLA_INICIAL,
        codigoEscaneado: prev.texto.trim(),
        consumirEvento: true,
        textoEnCampo: prev.enCampoTexto ? prev.texto : null,
      };
    }

    return {
      estado: ESTADO_PISTOLA_INICIAL,
      codigoEscaneado: null,
      consumirEvento: false,
      textoEnCampo: null,
    };
  }

  if (params.key.length === 1) {
    const continuar =
      prev.texto.length > 0 &&
      prev.enCampoTexto === params.enCampoTexto &&
      delta <= maxIntervalMs;

    const nuevo: EstadoBufferPistola = continuar
      ? {
          texto: prev.texto + params.key,
          primerMs: prev.primerMs,
          ultimoMs: params.timestamp,
          enCampoTexto: params.enCampoTexto,
        }
      : {
          texto: params.key,
          primerMs: params.timestamp,
          ultimoMs: params.timestamp,
          enCampoTexto: params.enCampoTexto,
        };

    // En un <select>, bloquear el typeahead nativo si llega una ráfaga rápida
    // para que la pistola no cambie accidentalmente la profesional elegida.
    const bloquearSelect = params.esSelect && continuar && nuevo.texto.length >= 2;
    return {
      estado: nuevo,
      codigoEscaneado: null,
      consumirEvento: bloquearSelect,
      textoEnCampo: null,
    };
  }

  return {
    estado: ESTADO_PISTOLA_INICIAL,
    codigoEscaneado: null,
    consumirEvento: false,
    textoEnCampo: null,
  };
}

function esCampoEditable(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  if (target.tagName === "TEXTAREA") return true;
  if (target.isContentEditable) return true;
  if (target.tagName === "INPUT") {
    const tipo = (target as HTMLInputElement).type.toLowerCase();
    return ["text", "search", "number", "tel", "email", "url", "password"].includes(tipo);
  }
  return false;
}

/**
 * Escucha lecturas de pistola de barras USB en fase de captura.
 * Funciona tanto si el foco está en el diálogo/botón como si la cajera
 * dejó el cursor dentro de un buscador.
 */
export function usePistolaBarras({
  activo = true,
  onScan,
  onClearInputBurst,
  minLength = 6,
  maxIntervalMs = 55,
}: {
  activo?: boolean;
  onScan: (codigo: string) => void;
  onClearInputBurst?: (rafaga: string) => void;
  minLength?: number;
  maxIntervalMs?: number;
}) {
  const onScanRef = useRef(onScan);
  const onClearRef = useRef(onClearInputBurst);
  const bufferRef = useRef<EstadoBufferPistola>(ESTADO_PISTOLA_INICIAL);

  useEffect(() => {
    onScanRef.current = onScan;
  }, [onScan]);

  useEffect(() => {
    onClearRef.current = onClearInputBurst;
  }, [onClearInputBurst]);

  useEffect(() => {
    if (!activo) {
      bufferRef.current = ESTADO_PISTOLA_INICIAL;
      return;
    }

    const manejarTecla = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.key === "Escape") {
        bufferRef.current = ESTADO_PISTOLA_INICIAL;
        return;
      }

      const target = e.target;
      const enCampoTexto = esCampoEditable(target);
      const esSelect = target instanceof HTMLElement && target.tagName === "SELECT";

      const resultado = procesarTeclaPistola(bufferRef.current, {
        key: e.key,
        timestamp: e.timeStamp || performance.now(),
        enCampoTexto,
        esSelect,
        minLength,
        maxIntervalMs,
      });

      bufferRef.current = resultado.estado;

      if (resultado.consumirEvento) {
        e.preventDefault();
        e.stopPropagation();
      }

      if (resultado.codigoEscaneado) {
        if (resultado.textoEnCampo) {
          onClearRef.current?.(resultado.textoEnCampo);
        }
        onScanRef.current(resultado.codigoEscaneado);
      }
    };

    window.addEventListener("keydown", manejarTecla, true);
    return () => {
      window.removeEventListener("keydown", manejarTecla, true);
      bufferRef.current = ESTADO_PISTOLA_INICIAL;
    };
  }, [activo, minLength, maxIntervalMs]);
}
