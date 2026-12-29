import { requireUser } from "@/lib/auth";
import { PageHeader } from "@/components/admin/ui";
import { prisma } from "@/lib/db";
import { storageConfigurado } from "@/lib/storage";
import { MediaSlotForm } from "./MediaSlotForm";

export const metadata = { title: "Espacios de medios" };

export default async function MediaAdminPage() {
  await requireUser();
  // "pagina.blog" era la portada del blog, que ya no existe. La fila se
  // deja en la base (con su archivo, si tiene) pero no se muestra.
  const slots = await prisma.mediaSlot.findMany({
    where: { key: { not: "pagina.blog" } },
    orderBy: { order: "asc" },
  });

  const uploads = storageConfigurado();
  const filled = slots.filter((s) => s.url).length;

  // Agrupa por sección conservando el orden del diseño.
  const sections = slots.reduce<Record<string, typeof slots>>((acc, slot) => {
    (acc[slot.section] ??= []).push(slot);
    return acc;
  }, {});

  return (
    <>
      <PageHeader
        title="Espacios de medios"
        description="Guarda cada foto por separado. Para recuperar la imagen original de la portada, vacía el campo y guarda el cambio."
      />

      <div className="mb-8 flex flex-wrap items-center gap-4 border border-stone/70 bg-white px-6 py-5">
        <div>
          <p className="display text-3xl text-ink">
            {filled}
            <span className="text-xl text-clay">/{slots.length}</span>
          </p>
          <p className="mt-0.5 text-xs font-normal text-muted">
            espacios con material cargado
          </p>
        </div>

        <div className="ml-auto max-w-md text-xs leading-relaxed font-normal text-muted">
          {uploads
            ? "Sube un archivo o pega su URL para ver una vista previa."
            : "La subida directa está desactivada. Pega la URL de una imagen pública para usarla en la portada."}
        </div>
      </div>

      {Object.entries(sections).map(([section, items]) => (
        <section key={section} className="mb-12 last:mb-0">
          <h2 className="mb-5 border-b border-stone/70 pb-3 text-sm font-medium tracking-wide text-ink">
            {section}
            <span className="ml-3 text-xs font-normal text-muted">
              {items.filter((i) => i.url).length}/{items.length}
            </span>
          </h2>

          <div className="grid gap-5 2xl:grid-cols-2">
            {items.map((slot) => (
              <MediaSlotForm key={slot.key} slot={slot} uploads={uploads} />
            ))}
          </div>
        </section>
      ))}
    </>
  );
}
