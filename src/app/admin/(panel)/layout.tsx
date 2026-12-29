import { after } from "next/server";
import { Suspense } from "react";

import { OkToast } from "@/components/admin/Toast";
import { PanelShell, type GrupoNav } from "@/components/admin/PanelShell";
import { requireUser } from "@/lib/auth";
import { enviarRecordatoriosDelDia } from "@/lib/correo/recordatorio-dia";
import { canManageSettings } from "@/lib/constants";
import { logoutAction } from "@/app/admin/login/actions";

/**
 * Estructura del panel de Marea Rizada: un solo local, dos agendas (Salón y
 * Nails). La navegación va por áreas del día a día; en el celular, Hoy,
 * Agenda, Ventas y Clientes quedan como pestañas abajo.
 */
export default async function PanelLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireUser(true);

  // Primera entrada del día al panel: recordatorio "tu cita es hoy" a quien
  // tiene cita hoy. Corre después de responder, sin hacer esperar la página.
  after(enviarRecordatoriosDelDia);

  const grupos: GrupoNav[] = user.role === "STAFF" ? [{
    titulo: null,
    items: [
      { label: "Mi agenda", href: "/admin/agenda", icono: "agenda" },
      ...(user.member ? [{ label: "Mis insumos", href: "/admin/insumos", icono: "productos" as const }] : []),
      ...(user.member?.canViewCommissions ? [{
        label: "Mis comisiones", href: `/admin/reportes/comisiones/${user.member.id}`, icono: "comisiones" as const,
      }] : []),
    ],
  }] : [
    {
      titulo: null,
      items: [
        { label: "Hoy", href: "/admin", icono: "hoy" },
        { label: "Agenda", href: "/admin/agenda", icono: "agenda" },
        { label: "Ventas", href: "/admin/ventas", icono: "ventas" },
        { label: "Clientes", href: "/admin/clientes", icono: "clientes" },
      ],
    },
    {
      titulo: "Catálogo",
      items: [
        { label: "Servicios", href: "/admin/servicios", icono: "servicios" },
        ...(user.role === "ADMIN" ? [{ label: "Bodega de insumos", href: "/admin/insumos", icono: "productos" as const }] : []),
        { label: "Productos", href: "/admin/productos", icono: "productos" },
        { label: "Promociones y cupones", href: "/admin/promociones", icono: "promociones" },
      ],
    },
    {
      titulo: "Equipo y local",
      items: [
        { label: "Equipo", href: "/admin/equipo", icono: "equipo" },
        { label: "Local", href: "/admin/sucursales", icono: "local" },
      ],
    },
    {
      titulo: "Números",
      items: [
        { label: "Reportes", href: "/admin/reportes", icono: "reportes" },
        ...(user.role === "ADMIN" ? [{ label: "Egresos", href: "/admin/reportes/egresos", icono: "reportes" as const }] : []),
        { label: "Comisiones", href: "/admin/reportes/comisiones", icono: "comisiones" },
      ],
    },
    {
      titulo: "Sitio",
      items: [
        { label: "Fotos y videos del sitio", href: "/admin/medios", icono: "medios" },
        ...(canManageSettings(user.role)
          ? [{ label: "Configuración", href: "/admin/configuracion", icono: "configuracion" as const }]
          : []),
      ],
    },
  ];

  return (
    <PanelShell grupos={grupos} user={user} logout={logoutAction}>
      <Suspense fallback={null}>
        <OkToast />
      </Suspense>
      {children}
    </PanelShell>
  );
}
