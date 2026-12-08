"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import {
  consumirVolverMisViajes,
  hayVolverMisViajes,
} from "@/lib/cuenta-mis-viajes-volver";

function bajarAMisViajes() {
  const el = document.getElementById("mis-viajes");
  if (!el) return false;
  // auto (no smooth): Next a veces pisa el smooth y te deja arriba otra vez.
  el.scrollIntoView({ behavior: "auto", block: "start" });
  return true;
}

/**
 * Tras Ver anuncio / Ver viaje, al volver a Mi cuenta baja a Mis viajes.
 * Reintenta un rato: el App Router a menudo resetea el scroll después del primer intento.
 */
export function ScrollAMisViajes() {
  const pathname = usePathname();

  useEffect(() => {
    if (pathname !== "/cuenta") return;

    const porHash = window.location.hash.replace(/^#/, "") === "mis-viajes";
    const porMarca = hayVolverMisViajes();
    if (!porHash && !porMarca) return;
    consumirVolverMisViajes();

    let cancelado = false;
    let hechos = 0;
    const intentar = () => {
      if (cancelado) return;
      bajarAMisViajes();
      hechos += 1;
    };

    intentar();
    const timers = [50, 150, 300, 500, 800, 1200, 1800, 2500].map((ms) =>
      window.setTimeout(intentar, ms)
    );
    const onLoad = () => intentar();
    const onPageShow = () => intentar();
    window.addEventListener("load", onLoad);
    window.addEventListener("pageshow", onPageShow);

    return () => {
      cancelado = true;
      for (const t of timers) window.clearTimeout(t);
      window.removeEventListener("load", onLoad);
      window.removeEventListener("pageshow", onPageShow);
      void hechos;
    };
  }, [pathname]);

  return null;
}
