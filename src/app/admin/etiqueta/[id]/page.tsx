import { notFound } from "next/navigation";

import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { EtiquetaImprimible } from "./EtiquetaImprimible";

export const dynamic = "force-dynamic";
export const metadata = { title: "Imprimir etiquetas" };

export default async function EtiquetaProductoPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireUser();
  const { id } = await params;

  const product = await prisma.product.findUnique({
    where: { id },
    select: {
      id: true,
      name: true,
      brand: true,
      size: true,
      price: true,
      barcode: true,
    },
  });

  if (!product) notFound();

  return <EtiquetaImprimible product={product} />;
}
