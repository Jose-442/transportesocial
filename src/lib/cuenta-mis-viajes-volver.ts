/** Al salir de Mis viajes a un anuncio, al volver a Mi cuenta hay que bajar ahí. */

const KEY = "ts_cuenta_volver_mis_viajes";

export function marcarVolverMisViajes(): void {
  if (typeof window === "undefined") return;
  try {
    sessionStorage.setItem(KEY, "1");
  } catch {
    /* ignore */
  }
}

export function consumirVolverMisViajes(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const hay = sessionStorage.getItem(KEY) === "1";
    if (hay) sessionStorage.removeItem(KEY);
    return hay;
  } catch {
    return false;
  }
}

export function hayVolverMisViajes(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return sessionStorage.getItem(KEY) === "1";
  } catch {
    return false;
  }
}
