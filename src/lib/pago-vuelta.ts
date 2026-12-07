/** Tras Stripe/BBVA a veces se pierde el destino y acabas en Mi cuenta. */

const PAGO_VUELTA_KEY = "ts_pago_vuelta_reserva";

export function guardarVueltaPago(reservaId: string): void {
  if (typeof window === "undefined") return;
  const id = reservaId.trim();
  if (!id) return;
  const path = `/reservas/${id}`;
  try {
    sessionStorage.setItem(PAGO_VUELTA_KEY, path);
    localStorage.setItem(PAGO_VUELTA_KEY, path);
  } catch {
    /* ignore */
  }
}

export function leerVueltaPago(): string | null {
  if (typeof window === "undefined") return null;
  try {
    const path =
      sessionStorage.getItem(PAGO_VUELTA_KEY) ||
      localStorage.getItem(PAGO_VUELTA_KEY);
    if (!path || !path.startsWith("/reservas/")) return null;
    return path;
  } catch {
    return null;
  }
}

export function consumirVueltaPago(): string | null {
  const path = leerVueltaPago();
  if (!path) return null;
  try {
    sessionStorage.removeItem(PAGO_VUELTA_KEY);
    localStorage.removeItem(PAGO_VUELTA_KEY);
  } catch {
    /* ignore */
  }
  return path;
}
