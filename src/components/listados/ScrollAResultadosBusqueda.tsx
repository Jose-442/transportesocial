"use client";

import { useEffect } from "react";

/**
 * Baja la pantalla hasta los viajes: el formulario de búsqueda queda arriba,
 * fuera de vista, y se ven los resultados.
 */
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
      if (!el?.isConnected) return;
      const cab = document.querySelector("header.sticky");
      const margen =
        cab instanceof HTMLElement
          ? Math.max(64, Math.ceil(cab.getBoundingClientRect().height) + 8)
          : 72;
      const destino = Math.max(
        0,
        window.scrollY + el.getBoundingClientRect().top - margen
      );
      window.scrollTo({ top: destino, behavior: "smooth" });
    }, 280);
    return () => window.clearTimeout(espera);
  }, [activo, clave, id]);

  return null;
}
