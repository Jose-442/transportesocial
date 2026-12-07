/**
 * Plaza + bulto del mismo checkout suelen tener pagada_en casi a la vez.
 * Una ampliación posterior es otro cobro (otra hora) → otro lote.
 */
export function mismoLoteDePago(
  a: { id: string; pagada_en?: string | null },
  b: { id: string; pagada_en?: string | null }
): boolean {
  if (a.id === b.id) return true;
  const pa = a.pagada_en ? new Date(a.pagada_en).getTime() : NaN;
  const pb = b.pagada_en ? new Date(b.pagada_en).getTime() : NaN;
  if (!Number.isFinite(pa) || !Number.isFinite(pb)) return false;
  return Math.abs(pa - pb) <= 2 * 60 * 1000;
}

export function filtrarMismoLoteDePago<
  T extends { id: string; pagada_en?: string | null },
>(principal: T, filas: T[]): T[] {
  const delLote = filas.filter((fila) => mismoLoteDePago(principal, fila));
  return delLote.length > 0 ? delLote : [principal];
}
