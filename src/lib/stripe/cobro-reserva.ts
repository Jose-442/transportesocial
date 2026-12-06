export type CobroConReserva = {
  status: string;
  metadata?: Record<string, string> | null;
};

function idsMarcadosEnCobro(cobro: CobroConReserva): Set<string> {
  return new Set(
    [cobro.metadata?.reserva_ids, cobro.metadata?.reserva_id]
      .flatMap((valor) => (valor ?? "").split(","))
      .map((id) => id.trim())
      .filter(Boolean)
  );
}

/** El cobro es de estas reservas y de ninguna otra (marcadas ⊆ pedidas). */
export function cobroDeEstasReservas(
  cobro: CobroConReserva,
  reservaIds: readonly string[]
): boolean {
  if (cobro.status !== "succeeded") return false;
  const pedidas = new Set(reservaIds.map((id) => id.trim()).filter(Boolean));
  if (pedidas.size === 0) return false;

  const marcadas = idsMarcadosEnCobro(cobro);
  if (marcadas.size === 0) return false;

  for (const id of marcadas) {
    if (!pedidas.has(id)) return false;
  }
  return true;
}

/**
 * El cobro es EXACTAMENTE este conjunto (mismas reservas, ni más ni menos).
 * Evita confirmar plaza+bulto con un cobro que solo pagó la plaza.
 */
export function cobroExactamenteDeEstasReservas(
  cobro: CobroConReserva,
  reservaIds: readonly string[]
): boolean {
  if (cobro.status !== "succeeded") return false;
  const pedidas = new Set(reservaIds.map((id) => id.trim()).filter(Boolean));
  if (pedidas.size === 0) return false;

  const marcadas = idsMarcadosEnCobro(cobro);
  if (marcadas.size !== pedidas.size) return false;
  for (const id of pedidas) {
    if (!marcadas.has(id)) return false;
  }
  return true;
}

/** Si el cobro solo está en Stripe: el total se devuelve entero; el resto, solo lo que toca. */
export function reembolsoDesdeCobroStripe(
  tipo: "total" | "viaje_sin_gastos" | "mitad" | "viaje_menos_banco",
  cobradoCents: number,
  pedidoCents: number
): number {
  const cobrado = Math.max(0, Math.round(cobradoCents));
  const pedido = Math.max(0, Math.round(pedidoCents));
  if (cobrado < 1 || pedido < 1) return 0;
  if (tipo === "total") return cobrado;
  return Math.min(pedido, cobrado);
}
