import { requireUser } from "@/lib/auth";
import { PageHeader } from "@/components/admin/ui";

import { catalogoParaPromociones } from "../catalogo";
import { crearPromocion } from "../actions";
import { PromocionForm } from "../PromocionForm";

export const metadata = { title: "Nueva promoción" };

export default async function NuevaPromocionPage() {
  await requireUser();
  const catalogo = await catalogoParaPromociones();

  return (
    <>
      <PageHeader
        title="Nueva promoción"
        description="Define el descuento, dónde se aplica y durante cuánto tiempo."
        breadcrumb={{ label: "Promociones", href: "/admin/promociones" }}
      />
      <PromocionForm action={crearPromocion} catalogo={catalogo} />
    </>
  );
}
