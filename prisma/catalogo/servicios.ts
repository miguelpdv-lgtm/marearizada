import filas from "./servicios-reales.json";

const slugify = (s: string) =>
  s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/\$/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

const usados = new Set<string>();
export const serviciosReales = filas.map(fila => {
  const base = slugify(fila.name);
  let slug = base;
  let n = 2;
  while (usados.has(slug)) slug = base + "-" + n++;
  usados.add(slug);
  return { ...fila, slug };
});
