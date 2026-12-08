/** Tras Stripe/BBVA a veces se pierde el destino y acabas en Mi cuenta. */

const PAGO_VUELTA_KEY = "ts_pago_vuelta_reserva";
/** Caduca a los 40 min: evita mandar a una reserva vieja días después. */
const PAGO_VUELTA_MAX_MS = 40 * 60 * 1000;

type VueltaGuardada = { path: string; at: number };

function parseVuelta(raw: string | null): VueltaGuardada | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<VueltaGuardada>;
    if (
      typeof parsed.path === "string" &&
      parsed.path.startsWith("/reservas/") &&
      typeof parsed.at === "number"
    ) {
      return { path: parsed.path, at: parsed.at };
    }
  } catch {
    /* formato viejo: solo la ruta */
  }
  if (raw.startsWith("/reservas/")) {
    return { path: raw, at: Date.now() };
  }
  return null;
}

function vigente(v: VueltaGuardada): boolean {
  return Date.now() - v.at <= PAGO_VUELTA_MAX_MS;
}

export function guardarVueltaPago(reservaId: string): void {
  if (typeof window === "undefined") return;
  const id = reservaId.trim();
  if (!id) return;
  const payload = JSON.stringify({
    path: `/reservas/${id}`,
    at: Date.now(),
  } satisfies VueltaGuardada);
  try {
    sessionStorage.setItem(PAGO_VUELTA_KEY, payload);
    localStorage.setItem(PAGO_VUELTA_KEY, payload);
  } catch {
    /* ignore */
  }
}

export function leerVueltaPago(): string | null {
  if (typeof window === "undefined") return null;
  try {
    const raw =
      sessionStorage.getItem(PAGO_VUELTA_KEY) ||
      localStorage.getItem(PAGO_VUELTA_KEY);
    const v = parseVuelta(raw);
    if (!v) return null;
    if (!vigente(v)) {
      sessionStorage.removeItem(PAGO_VUELTA_KEY);
      localStorage.removeItem(PAGO_VUELTA_KEY);
      return null;
    }
    return v.path;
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
