import { notFound } from "next/navigation";

import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { sedesPermitidas } from "@/lib/branchAccess";
import { getSettings } from "@/lib/site";
import { ReciboImprimible } from "./ReciboImprimible";

export const dynamic = "force-dynamic";
export const metadata = { title: "Recibo de venta" };

export default async function ReciboVentaPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ autoprint?: string }>;
}) {
  const { id } = await params;
  const sp = await searchParams;
  const user = await requireUser();

  const [venta, settings] = await Promise.all([
    prisma.sale.findUnique({
      where: { id },
      include: {
        branch: {
          select: {
            id: true,
            name: true,
            city: true,
            address: true,
            neighborhood: true,
            phone: true,
            whatsapp: true,
          },
        },
        staff: { select: { name: true } },
        soldBy: { select: { name: true } },
        items: {
          orderBy: { id: "asc" },
          include: { staff: { select: { name: true } } },
        },
        payments: { orderBy: { amount: "desc" } },
        appointment: { select: { code: true, depositPaid: true } },
      },
    }),
    getSettings(),
  ]);

  if (!venta) notFound();
  if (sedesPermitidas(user, [venta.branch]).length === 0) notFound();

  return (
    <ReciboImprimible
      autoprint={sp.autoprint === "1"}
      negocio={{
        razonSocial: settings.get("legal.razonSocial") || null,
        nit: settings.get("legal.nit") || null,
        ciudad: settings.get("legal.ciudad") || null,
        whatsapp: settings.get("contact.whatsapp") || null,
      }}
      venta={{
        id: venta.id,
        code: venta.code,
        createdAt: venta.createdAt.toISOString(),
        branch: venta.branch,
        clientName: venta.clientName,
        clientPhone: venta.clientPhone,
        clientDocType: venta.clientDocType,
        clientDocument: venta.clientDocument,
        paymentMethod: venta.paymentMethod,
        notes: venta.notes,
        staffName: venta.staff?.name ?? null,
        soldByName: venta.soldBy?.name ?? null,
        appointmentCode: venta.appointment?.code ?? null,
        items: venta.items.map((i) => ({
          id: i.id,
          name: i.name,
          quantity: i.quantity,
          unitPrice: i.unitPrice,
          discount: i.discount,
          staffName: i.staff?.name ?? null,
        })),
        payments: venta.payments.map((p) => ({
          id: p.id,
          method: p.method,
          amount: p.amount,
        })),
      }}
    />
  );
}
