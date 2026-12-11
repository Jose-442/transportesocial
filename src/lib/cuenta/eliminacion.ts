import type { SupabaseClient } from "@supabase/supabase-js";

/** Viajes de verdad en curso: no se puede borrar la cuenta. */
const ESTADOS_RESERVA_ACTIVOS = [
  "pendiente_aprobacion",
  "confirmada",
  "pagado_escrow",
  "en_transito",
  "entregado",
  "disputa",
] as const;

export type BloqueoEliminacion = {
  mensaje: string;
  enlace?: string;
};

export async function obtenerBloqueosEliminacion(
  supabase: SupabaseClient,
  userId: string,
  saldoAcumulado: number
): Promise<BloqueoEliminacion[]> {
  const bloqueos: BloqueoEliminacion[] = [];

  const { data: reservasActivas } = await supabase
    .from("reservas")
    .select("id, ruta_conductor_id")
    .or(`cliente_id.eq.${userId},transportista_id.eq.${userId}`)
    .in("estado", [...ESTADOS_RESERVA_ACTIVOS]);

  const viajesActivos = new Set(
    (reservasActivas ?? []).map((fila) => fila.ruta_conductor_id || fila.id)
  );
  if (viajesActivos.size > 0) {
    const n = viajesActivos.size;
    bloqueos.push({
      mensaje: `Tienes ${n} viaje${n !== 1 ? "s" : ""} sin cerrar.`,
      enlace: "/cuenta/viajes",
    });
  }

  const { data: misReservasIds } = await supabase
    .from("reservas")
    .select("id")
    .or(`cliente_id.eq.${userId},transportista_id.eq.${userId}`);

  const reservaIds = (misReservasIds ?? []).map((r) => r.id);
  if (reservaIds.length > 0) {
    const { count: disputasCount } = await supabase
      .from("disputas")
      .select("id", { count: "exact", head: true })
      .eq("estado", "abierta")
      .in("reserva_id", reservaIds);

    if ((disputasCount ?? 0) > 0) {
      bloqueos.push({
        mensaje: `Tienes ${disputasCount} disputa${disputasCount !== 1 ? "s" : ""} abierta${disputasCount !== 1 ? "s" : ""}.`,
        enlace: "/cuenta/viajes",
      });
    }
  }

  // Un viaje o anuncio publicado sin reservas hechas no bloquea:
  // al eliminar la cuenta se cancelan solos.

  if (saldoAcumulado > 0) {
    bloqueos.push({
      mensaje: `Tienes saldo acumulado (${saldoAcumulado.toFixed(2)} €). Espera a que se liberen los pagos o contacta con soporte.`,
      enlace: "/cuenta",
    });
  } else if (saldoAcumulado < 0) {
    bloqueos.push({
      mensaje: `Tienes una deuda pendiente con la web (${Math.abs(saldoAcumulado).toFixed(2)} €), de la comisión del banco tras un rechazo. Se descuenta en tu próximo viaje cobrado; si quieres darte de baja antes, contacta con soporte.`,
      enlace: "/cuenta",
    });
  }

  return bloqueos;
}
