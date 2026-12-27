"use client";

/**
 * Imprime una URL del mismo origen (por ejemplo `/admin/recibo/[id]?autoprint=1`)
 * usando un iframe oculto para evitar bloqueadores de ventanas emergentes y
 * no perder la pantalla actual del panel. Si no es posible crear el iframe,
 * abre la ruta en una pestaña nueva.
 */
export function imprimirUrl(url: string) {
  if (typeof window === "undefined") return;

  try {
    const previo = document.getElementById("mr-print-frame");
    if (previo) previo.remove();

    const frame = document.createElement("iframe");
    frame.id = "mr-print-frame";
    frame.setAttribute("aria-hidden", "true");
    frame.style.position = "fixed";
    frame.style.left = "-9999px";
    frame.style.top = "0";
    frame.style.width = "320px";
    frame.style.height = "600px";
    frame.style.opacity = "0";
    frame.style.pointerEvents = "none";
    frame.style.border = "0";
    frame.src = url;
    document.body.appendChild(frame);

    window.setTimeout(() => {
      if (document.body.contains(frame)) frame.remove();
    }, 120_000);
  } catch {
    window.open(url, "_blank", "noopener,noreferrer");
  }
}
