import { createClient } from "npm:@supabase/supabase-js@2";
import { timingSafeEqual } from "node:crypto";

// SHA-256 del token aleatorio de 256 bits guardado en Vercel (solo Production).
const digest = "bc33fd7644e13e4c39acc0656aed1f1d2ab104990540a965c0965630163dea7a";
const encode = (v) => new TextEncoder().encode(v);
const allowed = /^(servicios|productos|equipo|historias|sucursales|blog|galeria|medios|marca)\/[a-z0-9_-]{1,120}\.[a-z0-9]{1,12}$/i;

Deno.serve(async (req) => {
  const token = req.headers.get("authorization")?.match(/^Bearer ([a-f0-9]{64})$/)?.[1];
  if (req.method !== "POST" || !token) return new Response(null, { status: 401 });
  const hash = new Uint8Array(await crypto.subtle.digest("SHA-256", encode(token)));
  const hex = Array.from(hash, b => b.toString(16).padStart(2, "0")).join("");
  if (!timingSafeEqual(encode(hex), encode(digest))) return new Response(null, { status: 403 });

  const body = await req.json().catch(() => null);
  if (typeof body?.ruta !== "string" || !allowed.test(body.ruta)) {
    return new Response(null, { status: 400 });
  }
  const storage = createClient(Deno.env.get("SUPABASE_URL"), Deno.env.get("SUPABASE_SERVICE_ROLE_KEY"),
    { auth: { persistSession: false, autoRefreshToken: false } }).storage;
  const bucket = storage.from("media");
  if (body.action === "delete") {
    const { error } = await bucket.remove([body.ruta]);
    return Response.json({ ok: !error });
  }
  if (body.action !== "sign") return new Response(null, { status: 400 });
  const { data, error } = await bucket.createSignedUploadUrl(body.ruta);
  if (error) return new Response(null, { status: 502 });
  return Response.json({ signedUrl: data.signedUrl, urlPublica: bucket.getPublicUrl(body.ruta).data.publicUrl });
});

