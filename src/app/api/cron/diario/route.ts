import { timingSafeEqual } from "node:crypto";

import { NextResponse, type NextRequest } from "next/server";

import { liberarVencidas } from "@/lib/agenda";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function GET(req: NextRequest) {
  const secreto = process.env.CRON_SECRET ?? "";
  if (!secreto) {
    return NextResponse.json({ error: "Falta CRON_SECRET" }, { status: 503 });
  }
  const recibido = Buffer.from(req.headers.get("authorization") ?? "");
  const esperado = Buffer.from(`Bearer ${secreto}`);
  if (recibido.length !== esperado.length || !timingSafeEqual(recibido, esperado)) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  return NextResponse.json({ liberadas: await liberarVencidas() });
}
