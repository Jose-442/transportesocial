export function parseSafeInternalRedirect(
  value: string | string[] | undefined | null
): string | null {
  const raw = Array.isArray(value) ? value[0] : value;
  if (!raw || typeof raw !== "string") return null;

  const trimmed = raw.trim();
  if (!trimmed.startsWith("/")) return null;
  if (trimmed.startsWith("//")) return null;
  if (/^https?:/i.test(trimmed)) return null;
  if (trimmed.includes("\\")) return null;
  // El navegador quita tabuladores y saltos de línea: "/\t/evil.com" acabaría en "//evil.com"
  if (/[\u0000-\u001f\u007f]/.test(trimmed)) return null;

  try {
    const base = "https://www.transportesocial.es";
    if (new URL(trimmed, base).origin !== base) return null;
  } catch {
    return null;
  }

  return trimmed;
}

export function hrefLoginConVuelta(destino: string): string {
  const seguro = parseSafeInternalRedirect(destino);
  if (!seguro) return "/login";
  return `/login?redirect=${encodeURIComponent(seguro)}`;
}

export function etiquetaRedirectVehiculo(redirect: string): string | null {
  const path = redirect.split("?")[0] ?? redirect;
  if (/^\/bultos\/[^/]+$/.test(path)) return "Volver a la propuesta";
  if (path === "/rutas/nueva") return "Volver a publicar ruta";
  if (path === "/ciudad/nueva") return "Volver a publicar el trayecto";
  return null;
}
