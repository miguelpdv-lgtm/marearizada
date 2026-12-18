"use client";

import { useActionState, useState } from "react";
import type { MediaSlot } from "@prisma/client";

import { SubmitButton } from "@/components/admin/form";
import { Badge } from "@/components/admin/ui";
import { Uploader } from "@/components/admin/Uploader";
import { updateMediaSlot } from "./actions";
import type { ActionState } from "@/lib/actions";

export function MediaSlotForm({ slot, uploads }: { slot: MediaSlot; uploads: boolean }) {
  const action = updateMediaSlot.bind(null, slot.key);
  const [state, formAction] = useActionState(action, {} as ActionState);
  const [url, setUrl] = useState(slot.url ?? "");
  const [poster, setPoster] = useState(slot.posterUrl ?? "");

  const isVideo = slot.kind === "VIDEO" || slot.kind === "REEL";
  const original = slot.key.startsWith("portada.")
    ? `/landing/figma/${slot.key.slice(8)}.png`
    : "";
  const preview = /^(https?:\/\/|\/(?!\/))/.test(url) ? url : original;

  return (
    <div className="min-w-0 rounded-2xl border border-stone/70 bg-white">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-stone/70 px-5 py-4">
        <div className="min-w-0">
          <p className="flex items-center gap-2 text-sm text-ink">
            {slot.label}
          </p>
        </div>

        {slot.url ? (
          <Badge tone="success">Cargado</Badge>
        ) : original ? (
          <Badge tone="success">Original</Badge>
        ) : (
          <Badge tone="warning">Pendiente</Badge>
        )}
      </div>

      <div className="grid gap-5 p-5 sm:grid-cols-[minmax(0,1fr)_180px]">
        <form action={formAction}>
          {slot.recommendation && (
            <p className="mb-4 text-xs leading-relaxed font-normal text-muted">
              {slot.recommendation}
            </p>
          )}

          {uploads && <Uploader carpeta="medios" onSubido={setUrl} compacto soloImagen={!isVideo} />}
          <label className={uploads ? "mt-4 block text-sm" : "block text-sm"}>
            URL del archivo
            <input name="url" type="text" inputMode="url" value={url}
              onChange={(event) => setUrl(event.target.value.trim())}
              placeholder="https://… o /ruta"
              className="mt-2 block min-h-11 w-full rounded-lg border border-stone px-3" />
          </label>

          {isVideo && (
            <>
              <label className="mt-4 mb-1.5 block text-[10px] tracking-[0.12em] text-muted uppercase">
                Imagen de portada (opcional)
              </label>
              <div className="space-y-2">
                {uploads && <Uploader carpeta="medios" onSubido={setPoster} compacto soloImagen />}
                <input type="text" aria-label="URL de portada" name="posterUrl" value={poster} onChange={(event) => setPoster(event.target.value)} />
                {poster && (
                  <p className="t-small truncate">{poster.split("/").pop()}</p>
                )}
              </div>
            </>
          )}

          {state.error && (
            <p className="mt-3 text-xs text-red-600">{state.error}</p>
          )}
          {state.ok && state.message && (
            <p className="mt-3 text-xs text-emerald-600">{state.message}</p>
          )}

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <SubmitButton className="px-6 py-2.5">Guardar</SubmitButton>
            {url && (
              <button
                type="button"
                onClick={() => setUrl("")}
                className="min-h-11 text-sm text-muted hover:text-red-600"
              >
                Vaciar campo
              </button>
            )}
          </div>
        </form>

        {/* Vista previa */}
        <div
          className="w-full self-start overflow-hidden rounded-xl border border-stone bg-sand/40"
          style={{ aspectRatio: slot.aspect || "16/9" }}
        >
          {preview ? (
            isVideo ? (
              <video
                src={preview}
                muted
                loop
                autoPlay
                playsInline
                className="h-full w-full object-cover"
              />
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={preview} alt="" className="h-full w-full object-cover" />
            )
          ) : (
            <span className="media-hatch flex h-full w-full items-center justify-center text-center text-[10px] text-muted">
              {slot.aspect}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
