"use client";

import { useEffect } from "react";
import { scrollAlCampo } from "@/lib/scroll-campo";

/** Baja la pantalla a los resultados cuando la búsqueda encuentra viajes. */
export function ScrollAResultadosBusqueda({
  id = "resultados-busqueda",
  activo,
  clave,
}: {
  id?: string;
  activo: boolean;
  /** Cambia al cambiar filtros (origen, destino, fecha…). */
  clave: string;
}) {
  useEffect(() => {
    if (!activo) return;
    const espera = window.setTimeout(() => {
      const el = document.getElementById(id);
      if (el) scrollAlCampo(el);
    }, 250);
    return () => window.clearTimeout(espera);
  }, [activo, clave, id]);

  return null;
}
