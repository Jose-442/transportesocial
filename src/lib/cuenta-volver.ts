import { parseSafeInternalRedirect } from "@/lib/safe-redirect";

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

/** Destinos seguros tras guardar el vehículo en Mi cuenta. */
export function parseCuentaVolver(
  value: string | string[] | undefined
): string | null {
  const raw = Array.isArray(value) ? value[0] : value;
  const seguro = parseSafeInternalRedirect(raw);
  if (!seguro) return null;

  const path = (seguro.split("?")[0] ?? seguro).replace(/\/$/, "") || "/";
  if (path === "/ciudad/nueva") return path;
  if (path === "/rutas/nueva") {
    const query = seguro.includes("?")
      ? seguro.slice(seguro.indexOf("?") + 1)
      : "";
    const repetir = new URLSearchParams(query).get("repetir");
    if (repetir && UUID_RE.test(repetir)) {
      return `/rutas/nueva?repetir=${repetir}`;
    }
    return path;
  }

  const bulto = path.match(/^\/bultos\/([^/]+)$/);
  if (bulto && UUID_RE.test(bulto[1])) return path;

  return null;
}

export function cuentaHrefConVolver(dest: string): string {
  return `/cuenta?volver=${encodeURIComponent(dest)}`;
}

/** Si falta el vehículo, primero se piden sus datos y luego se vuelve a publicar. */
export function hrefVehiculoAntesDePublicar(
  dest: "/rutas/nueva" | "/ciudad/nueva",
  repetir?: string | null
): string {
  if (dest === "/rutas/nueva" && repetir && UUID_RE.test(repetir)) {
    return cuentaHrefConVolver(`/rutas/nueva?repetir=${repetir}`);
  }
  return cuentaHrefConVolver(dest);
}

/** Vuelves al anuncio/formulario tras guardar el vehículo. */
export function hrefTrasGuardarVehiculo(dest: string): string {
  const sep = dest.includes("?") ? "&" : "?";
  return `${dest}${sep}desde=vehiculo`;
}
