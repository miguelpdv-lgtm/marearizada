import type { Metadata } from "next";
import Link from "next/link";

import { configAgenda, fechaBogota, horaBogota, hoyBogota } from "@/lib/agenda";
import { whatsappLink } from "@/lib/format";
import { getSettings } from "@/lib/site";
import { prisma } from "@/lib/db";
import { etiquetaFecha, hora12 } from "../fechas";
import { BuscarCita, CambiarCita } from "./CambiarCita";
import { cargarCita, motivoNoCambiable } from "./cita";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Cambiar mi cita",
  robots: { index: false, follow: false },
};

/**
 * La clienta mueve su cita sola. Sin enlace, pide el código y el celular;
 * con el enlace firmado (del correo o de la búsqueda) muestra la cita y deja
 * elegir otro día y hora libres.
 */
export default async function CambiarCitaPage({
  searchParams,
}: {
  searchParams: Promise<{ codigo?: string; t?: string }>;
}) {
  const { codigo, t } = await searchParams;
  const cita = codigo && t ? await cargarCita(codigo, t) : null;
  const settings = await getSettings();

  return (
    <section className="rf rf-change-page">
      <div className="rf-wrap">
        <header className="rf-change-heading">
          <h1>Cambiar mi cita</h1>
          <p className="rf-lead">Busca tu reserva o elige un nuevo horario disponible.</p>
        </header>

        {!cita ? (
          <div className="rf-change-search">
            {codigo && t && (
              <p className="rf-empty rf-change-notice">
                Ese enlace ya no es válido. Busca tu cita con el código y tu celular.
              </p>
            )}
            <p className="rf-change-help">
              Escribe el código que te llegó al reservar (por ejemplo <strong>MR-7K3P</strong>) y el
              celular con el que reservaste.
            </p>
            <BuscarCita codigoInicial={codigo ?? ""} />
          </div>
        ) : (
          <Detalle cita={cita} token={t!} whatsappGeneral={settings.get("contact.whatsapp")} />
        )}

        <p className="rf-change-return">
          <Link href="/reservar">
            Reservar una cita nueva
          </Link>
        </p>
      </div>
    </section>
  );
}

async function Detalle({
  cita,
  token,
  whatsappGeneral,
}: {
  cita: NonNullable<Awaited<ReturnType<typeof cargarCita>>>;
  token: string;
  whatsappGeneral: string;
}) {
  const [cfg, horario] = await Promise.all([
    configAgenda(),
    prisma.businessHour.findMany({ where: { branchId: cita.branchId, closed: false } }),
  ]);
  const motivo = cita.branch.closedNotice ?? motivoNoCambiable(cita, cfg.minHorasAntes);
  const wa = whatsappLink(
    cita.branch.whatsapp || whatsappGeneral,
    `¡Hola Marea Rizada! Quiero cambiar mi cita ${cita.code}.`,
  );
  const fecha = fechaBogota(cita.startsAt);

  return (
    <div className="rf-change-content">
      <div className="rf-change-summary">
        <h2>Tu cita ahora</h2>
        <dl>
          <div>
            <dt>Servicio</dt>
            <dd>{cita.service.name}</dd>
          </div>
          <div>
            <dt>Cuándo</dt>
            <dd>
              {etiquetaFecha(fecha)} · {hora12(horaBogota(cita.startsAt))}
            </dd>
          </div>
          <div>
            <dt>Dónde</dt>
            <dd>
              {cita.branch.city}
              <span>{cita.branch.address}</span>
            </dd>
          </div>
        </dl>
      </div>

      {motivo ? (
        <div className="rf-change-blocked">
          <p className="rf-empty rf-change-notice">{motivo}</p>
          {wa && (
            <a href={wa} target="_blank" rel="noopener noreferrer" className="rf-btn rf-btn--outline">
              Escribirnos por WhatsApp
            </a>
          )}
        </div>
      ) : (
        <CambiarCita
          codigo={cita.code}
          token={token}
          hoy={hoyBogota()}
          maxDias={cfg.maxDiasAdelante}
          ultimaCita={Object.fromEntries(horario.map((h) => [h.weekday, h.closesAt]))}
        />
      )}
    </div>
  );
}
