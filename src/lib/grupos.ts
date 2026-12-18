/** Subdivisiones visuales para los dos grupos generales del catálogo importado.
 * Las categorías específicas editadas por el equipo conservan su nombre. */
export function grupoServicio(categoria: string, servicio: string) {
  if (!/^(cabello|marea rizada nails)$/i.test(categoria.trim())) return categoria;
  const nombre = servicio.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toUpperCase();
  const reglas: [RegExp, string][] = [
    [/^MAREA/, "Rituales Marea"], [/^CORTE/, "Cortes"], [/^COLOR/, "Color"],
    [/BLOWER|CHUMIS|TRENZAS|LAVADO/, "Peinados y lavado"],
    [/MANTEN/, "Mantenimiento"], [/RETIRO/, "Retiros"],
    [/DISENO|ADICIONAL|FLOR/, "Diseños y adicionales"], [/PRESS/, "Press on"],
    [/RUBBER|POLY\s*GEL|ACRILICA/, "Rubber, gel y acrílico"],
    [/PIES|SPA|PEDICURA/, "Pies y spa"], [/MANOS|ESMALTE|LIMPIEZA|MANICURA/, "Manos y esmalte"],
  ];
  return reglas.find(([regla]) => regla.test(nombre))?.[1] ?? categoria;
}

export function agrupar<T>(items: T[], clave: (item: T) => string) {
  const grupos = new Map<string, T[]>();
  for (const item of items) {
    const nombre = clave(item);
    if (!grupos.has(nombre)) grupos.set(nombre, []);
    grupos.get(nombre)!.push(item);
  }
  return [...grupos].map(([nombre, lista]) => ({ nombre, lista }));
}
