/**
 * Generación y codificación de códigos de barras sin dependencias externas.
 *
 * - Productos: EAN-13 interno (prefijo GS1 200 de uso en tienda + 9 dígitos
 *   aleatorios + dígito de control Módulo 10). Legible por cualquier pistola
 *   USB 1D/2D como la SAT PCS.
 * - Comprobantes y códigos alfanuméricos (ej. "MR-V-7K3Q"): Code 128 Subset B.
 */

const EAN13_L = [
  "0001101", // 0
  "0011001", // 1
  "0010011", // 2
  "0111101", // 3
  "0100011", // 4
  "0110001", // 5
  "0101111", // 6
  "0111011", // 7
  "0110111", // 8
  "0001011", // 9
] as const;

const EAN13_PARITY = [
  "LLLLLL", // 0
  "LLGLGG", // 1
  "LLGGLG", // 2
  "LLGGGL", // 3
  "LGLLGG", // 4
  "LGGLLG", // 5
  "LGGGLL", // 6
  "LGLGLG", // 7
  "LGLGGL", // 8
  "LGGLGL", // 9
] as const;

const invertirBits = (bits: string) =>
  bits.replace(/0|1/g, (b) => (b === "0" ? "1" : "0"));

const EAN13_R = EAN13_L.map(invertirBits);
const EAN13_G = EAN13_R.map((bits) => bits.split("").reverse().join(""));

/** Calcula el dígito de control GS1 Módulo 10 para una base de 12 dígitos. */
export function calcularDigitoControlEan13(base12: string): number {
  if (!/^\d{12}$/.test(base12)) {
    throw new Error("La base EAN-13 debe tener exactamente 12 dígitos.");
  }
  let suma = 0;
  for (let i = 0; i < 12; i++) {
    const digito = Number(base12[i]);
    suma += i % 2 === 0 ? digito : digito * 3;
  }
  return (10 - (suma % 10)) % 10;
}

/** Valida formato (13 dígitos) y dígito de control EAN-13. */
export function esEan13Valido(codigo: string): boolean {
  if (!/^\d{13}$/.test(codigo)) return false;
  return Number(codigo[12]) === calcularDigitoControlEan13(codigo.slice(0, 12));
}

/**
 * Genera un código EAN-13 interno de tienda (`200` + 9 dígitos en
 * [100000000, 999999999] + dígito de control). El rango evita colisionar
 * con los códigos secuenciales `200000000xxx` del backfill de migración.
 */
export function generarCodigoBarras(): string {
  const buf = new Uint32Array(1);
  globalThis.crypto.getRandomValues(buf);
  const cuerpo = 100_000_000 + (buf[0] % 900_000_000);
  const base12 = `200${cuerpo}`;
  return `${base12}${calcularDigitoControlEan13(base12)}`;
}

/** Formatea un EAN-13 para lectura humana: `2 001234 567890`. */
export function formatearEan13(codigo: string): string {
  if (!/^\d{13}$/.test(codigo)) return codigo;
  return `${codigo[0]} ${codigo.slice(1, 7)} ${codigo.slice(7, 13)}`;
}

/** Codifica un EAN-13 válido a su patrón exacto de 95 módulos ('0'/'1'). */
export function codificarEan13(codigo: string): string {
  if (!esEan13Valido(codigo)) {
    throw new Error(`Código EAN-13 inválido: ${codigo}`);
  }
  const primero = Number(codigo[0]);
  const paridad = EAN13_PARITY[primero];

  let bits = "101"; // guarda inicial
  for (let i = 1; i <= 6; i++) {
    const d = Number(codigo[i]);
    bits += paridad[i - 1] === "L" ? EAN13_L[d] : EAN13_G[d];
  }
  bits += "01010"; // guarda central
  for (let i = 7; i <= 12; i++) {
    const d = Number(codigo[i]);
    bits += EAN13_R[d];
  }
  bits += "101"; // guarda final
  return bits;
}

/** Índices de las barras guarda en EAN-13 (pueden extenderse hacia abajo). */
export function esModuloGuardaEan13(indice: number): boolean {
  return (
    indice <= 2 ||
    (indice >= 45 && indice <= 49) ||
    indice >= 92
  );
}

/**
 * Tabla ISO/IEC 15417 de anchos barra/espacio para Code 128 (valores 0–106).
 * Cada entrada 0–105 suma 11 módulos (bar, space, bar, space, bar, space).
 * Stop (106) suma 13 módulos e incluye la barra final de terminación.
 */
const CODE128_WIDTHS = [
  "212222", "222122", "222221", "121223", "121322", "131222", "122213", "122312",
  "132212", "221213", "221312", "231212", "112232", "122132", "122231", "113222",
  "123122", "123221", "223211", "221132", "221231", "213212", "223112", "312131",
  "311222", "321122", "321221", "312212", "322112", "322211", "212123", "212321",
  "232121", "111323", "131123", "131321", "112313", "132113", "132311", "211313",
  "231113", "231311", "112133", "112331", "132131", "113123", "113321", "133121",
  "313121", "211331", "231131", "213113", "213311", "213131", "311123", "311321",
  "331121", "312113", "312311", "332111", "314111", "221411", "431111", "111224",
  "111422", "121124", "121421", "141122", "141221", "112214", "112412", "122114",
  "122411", "142112", "142211", "241211", "221114", "413111", "241112", "134111",
  "111242", "121142", "121241", "114212", "124112", "124211", "411212", "421112",
  "421211", "212141", "214121", "412121", "111143", "111341", "131141", "114113",
  "114311", "411113", "411311", "113141", "114131", "311141", "411131", "211412",
  "211214", "211232", "2331112",
] as const;

const patronABits = (widths: string) => {
  let out = "";
  for (let i = 0; i < widths.length; i++) {
    const bit = i % 2 === 0 ? "1" : "0";
    out += bit.repeat(Number(widths[i]));
  }
  return out;
};

/**
 * Codifica texto ASCII imprimible (32–126) a patrón binario Code 128 Subset B.
 */
export function codificarCode128B(texto: string): string {
  if (!texto) throw new Error("El texto para Code 128B no puede estar vacío.");
  const valores: number[] = [104]; // Start Code B
  let suma = 104;
  for (let i = 0; i < texto.length; i++) {
    const code = texto.charCodeAt(i);
    if (code < 32 || code > 126) {
      throw new Error(`Carácter no soportado en Code 128B: "${texto[i]}"`);
    }
    const valor = code - 32;
    valores.push(valor);
    suma += valor * (i + 1);
  }
  valores.push(suma % 103); // Checksum Módulo 103
  valores.push(106); // Stop + barra final
  return valores.map((v) => patronABits(CODE128_WIDTHS[v])).join("");
}

export type BarraSvg = { x: number; width: number; guarda: boolean };

/**
 * Agrupa módulos '1' contiguos en rectángulos SVG compactos.
 */
export function modulosABarras(
  bits: string,
  quietZone: number,
  marcarGuarda?: (indice: number) => boolean,
): BarraSvg[] {
  const barras: BarraSvg[] = [];
  let i = 0;
  while (i < bits.length) {
    if (bits[i] !== "1") {
      i++;
      continue;
    }
    const guarda = Boolean(marcarGuarda?.(i));
    const inicio = i;
    while (i < bits.length && bits[i] === "1" && Boolean(marcarGuarda?.(i)) === guarda) {
      i++;
    }
    barras.push({
      x: quietZone + inicio,
      width: i - inicio,
      guarda,
    });
  }
  return barras;
}
