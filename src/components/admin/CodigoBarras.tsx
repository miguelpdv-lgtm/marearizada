import {
  codificarCode128B,
  codificarEan13,
  esEan13Valido,
  esModuloGuardaEan13,
  formatearEan13,
  modulosABarras,
} from "@/lib/barcodes";

/**
 * Código de barras SVG puro (sin librerías externas) optimizado para
 * impresión térmica y pantallas: usa `crispEdges`, negro puro `#000000`
 * sobre fondo blanco `#ffffff` y zonas silenciosas reglamentarias.
 */
export function CodigoBarras({
  value,
  height = 52,
  showText = true,
  className = "",
}: {
  value: string;
  height?: number;
  showText?: boolean;
  className?: string;
}) {
  const limpio = value.trim();
  if (!limpio) return null;

  const esEan = esEan13Valido(limpio);
  let bits: string;
  let etiqueta: string;

  if (esEan) {
    bits = codificarEan13(limpio);
    etiqueta = formatearEan13(limpio);
  } else {
    try {
      bits = codificarCode128B(limpio);
    } catch {
      return null;
    }
    etiqueta = limpio;
  }

  const quietZone = 10;
  const totalWidth = bits.length + quietZone * 2;
  const extensionGuarda = esEan && showText ? 6 : 0;
  const altoTexto = showText ? 16 : 0;
  const totalHeight = height + altoTexto;
  const barras = modulosABarras(
    bits,
    quietZone,
    esEan ? esModuloGuardaEan13 : undefined,
  );

  return (
    <svg
      role="img"
      aria-label={`Código de barras ${limpio}`}
      viewBox={`0 0 ${totalWidth} ${totalHeight}`}
      preserveAspectRatio="xMidYMid meet"
      shapeRendering="crispEdges"
      className={className || "h-auto w-full max-w-[260px]"}
    >
      <rect x={0} y={0} width={totalWidth} height={totalHeight} fill="#ffffff" />
      {barras.map((b) => (
        <rect
          key={b.x}
          x={b.x}
          y={0}
          width={b.width}
          height={b.guarda ? height + extensionGuarda : height}
          fill="#000000"
        />
      ))}
      {showText && (
        <text
          x={totalWidth / 2}
          y={height + 13}
          textAnchor="middle"
          fill="#000000"
          fontFamily="ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace"
          fontSize="10.5"
          fontWeight="600"
          letterSpacing={esEan ? "0.6" : "0.4"}
        >
          {etiqueta}
        </text>
      )}
    </svg>
  );
}
