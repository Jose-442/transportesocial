"use client";

import { useEffect } from "react";
import { consumirVolverMisViajes } from "@/lib/cuenta-mis-viajes-volver";

/** Tras Ver anuncio / Ver viaje, al volver a Mi cuenta baja a Mis viajes. */
export function ScrollAMisViajes() {
  useEffect(() => {
    const porHash = window.location.hash.replace(/^#/, "") === "mis-viajes";
    const porMarca = consumirVolverMisViajes();
    if (!porHash && !porMarca) return;

    let cancelado = false;
    const ir = () => {
      if (cancelado) return false;
      const el = document.getElementById("mis-viajes");
      if (!el) return false;
      el.scrollIntoView({ behavior: "smooth", block: "start" });
      return true;
    };

    if (ir()) return;

    const tiempos = [100, 250, 500, 900, 1500];
    const timers = tiempos.map((ms) =>
      window.setTimeout(() => {
        ir();
      }, ms)
    );
    return () => {
      cancelado = true;
      for (const t of timers) window.clearTimeout(t);
    };
  }, []);

  return null;
}
