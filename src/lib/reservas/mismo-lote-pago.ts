const VENTANA_LOTE_MS = 2 * 60 * 1000;
/** Holds sin pagar: plaza+bulto del mismo intento suelen crearse en pocos minutos. */
const VENTANA_CREACION_MS = 10 * 60 * 1000;

function cercanosEnTiempo(
  a: string | null | undefined,
  b: string | null | undefined,
  ventanaMs: number
): boolean {
  const ta = a ? new Date(a).getTime() : NaN;
  const tb = b ? new Date(b).getTime() : NaN;
  if (!Number.isFinite(ta) || !Number.isFinite(tb)) return false;
  return Math.abs(ta - tb) <= ventanaMs;
}

/**
 * Plaza + bulto del mismo checkout suelen tener pagada_en casi a la vez.
 * Una ampliación posterior es otro cobro (otra hora) → otro lote.
 */
export function mismoLoteDePago(
  a: { id: string; pagada_en?: string | null },
  b: { id: string; pagada_en?: string | null }
): boolean {
  if (a.id === b.id) return true;
  return cercanosEnTiempo(a.pagada_en, b.pagada_en, VENTANA_LOTE_MS);
}

export function filtrarMismoLoteDePago<
  T extends { id: string; pagada_en?: string | null },
>(principal: T, filas: T[]): T[] {
  const delLote = filas.filter((fila) => mismoLoteDePago(principal, fila));
  return delLote.length > 0 ? delLote : [principal];
}

/**
 * Antes de pagar: solo hermanas del mismo intento (creación cercana).
 * Evita meter un hold viejo abandonado en el checkout nuevo.
 */
export function mismoLotePendientePago(
  a: { id: string; created_at?: string | null; tipo?: string | null },
  b: { id: string; created_at?: string | null; tipo?: string | null }
): boolean {
  if (a.id === b.id) return true;
  if (!cercanosEnTiempo(a.created_at, b.created_at, VENTANA_CREACION_MS)) {
    return false;
  }
  // Dos plazas (o dos bultos) del mismo tipo: duplicado de reintento, no lote.
  if (a.tipo && b.tipo && a.tipo === b.tipo) return false;
  return true;
}

export function filtrarMismoLotePendientePago<
  T extends { id: string; created_at?: string | null; tipo?: string | null },
>(principal: T, filas: T[]): T[] {
  const delLote = filas.filter((fila) =>
    mismoLotePendientePago(principal, fila)
  );
  return delLote.length > 0 ? delLote : [principal];
}
