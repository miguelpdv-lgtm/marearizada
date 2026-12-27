"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";

import { usePistolaBarras } from "@/lib/scanner";

/**
 * Permite pasar un producto por la pistola lectora directamente en la lista
 * de productos para filtrar por su código de barras al instante.
 */
export function PistolaProductosListener() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();

  usePistolaBarras({
    activo: true,
    onScan: (codigo) => {
      const siguiente = new URLSearchParams(params.toString());
      siguiente.set("q", codigo.trim());
      router.replace(`${pathname}?${siguiente.toString()}`, { scroll: false });
    },
  });

  return null;
}
