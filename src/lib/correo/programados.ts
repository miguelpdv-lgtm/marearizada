import "server-only";

import type { Appointment, Branch, Service } from "@prisma/client";

import { getSettings } from "@/lib/site";

import { cuando, enlaceCambiar, pieDe } from "./avisos";
import { correoDelSalon, enviar } from "./enviar";
import { boton, escapar, fila, parrafo, plantilla, tablaDatos } from "./plantilla";

type Cita = Appointment & { service: Service | null; branch: Branch | null };
type Ajustes = Awaited<ReturnType<typeof getSettings>>;

const primerNombre = (nombre: string) => escapar(nombre.trim().split(/\s+/)[0] ?? nombre);

export async function enviarRecordatorio(cita: Cita, settings: Ajustes, delDia = false) {
  if (!cita.clientEmail) return false;
  const sede = cita.branch;
  const whatsapp = sede?.whatsapp || settings.get("contact.whatsapp");

  return enviar({
    para: cita.clientEmail,
    asunto: delDia ? `Hoy te esperamos: ${cuando(cita.startsAt)}` : `Te esperamos: ${cuando(cita.startsAt)}`,
    responderA: correoDelSalon(settings.get("contact.email")) || null,
    html: plantilla({
      titulo: delDia ? "Tu cita es hoy" : "Tu cita se acerca",
      etiqueta: delDia ? "Hoy" : "Recordatorio",
      despedida: true,
      pie: pieDe(settings, "Te llega porque tienes una cita en Marea Rizada."),
      preencabezado: `${cita.service?.name ?? "Tu cita"} · ${cuando(cita.startsAt)}`,
      cuerpo: [
        parrafo(`Hola ${primerNombre(cita.clientName)}, ${delDia ? "hoy te esperamos" : "te recordamos tu cita"}:`),
        tablaDatos(
          [
            fila("Servicio", escapar(cita.service?.name ?? "—")),
            fila("Cuándo", escapar(cuando(cita.startsAt))),
            fila("Dónde", escapar(`${sede?.name ?? ""} · ${sede?.address ?? ""}`)),
            fila("Tu código", `<span style="font-family:monospace;letter-spacing:.05em;">${escapar(cita.code)}</span>`),
          ].join(""),
        ),
        parrafo(
          "Si puedes, llega con el pelo como lo llevas normalmente: así vemos cómo se comporta tu rizo en el día a día.",
        ),
        parrafo("¿No alcanzas a venir? Muévela tú misma con este botón, mientras haya cupo:"),
        boton(delDia ? "Reagendar mi cita" : "Cambiar mi cita", enlaceCambiar(cita.code)),
        whatsapp ? parrafo(`O escríbenos por WhatsApp al ${escapar(whatsapp)}.`) : "",
      ].join(""),
    }),
  });
}
