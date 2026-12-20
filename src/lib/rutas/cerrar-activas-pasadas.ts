import type { SupabaseClient } from "@supabase/supabase-js";

/**
 * Viajes publicados (activa) cuya hora de salida ya pasó: pasan a caducada.
 * Así dejan de contar como «activos» en admin y en el resumen.
 * No toca «reservada» (puede haber cobro / viaje en curso).
 * «completada» solo cuando hubo reserva/viaje de verdad.
 */
export async function cerrarRutasActivasPasadas(
  admin: SupabaseClient
): Promise<number> {
  const ahora = new Date().toISOString();
  const { data, error } = await admin
    .from("rutas_conductores")
    .update({ estado: "caducada" })
    .eq("estado", "activa")
    .lt("fecha_llegada_prevista", ahora)
    .select("id");

  if (error) {
    console.error("[cerrar-activas-pasadas]", error.message);
    return 0;
  }
  return data?.length ?? 0;
}

export async function contarViajesActivosVigentes(
  admin: SupabaseClient
): Promise<number> {
  const { count, error } = await admin
    .from("rutas_conductores")
    .select("id", { count: "exact", head: true })
    .eq("estado", "activa");

  if (error) {
    console.error("[contar-viajes-activos]", error.message);
    return 0;
  }
  return count ?? 0;
}

export type ContadoresAnunciosViaje = {
  todas: number;
  activa: number;
  reservada: number;
  cancelada: number;
  caducada: number;
};

/** Conteos para las pestañas de admin Anuncios (sin viajes ya terminados). */
export async function contarAnunciosViajePorEstado(
  admin: SupabaseClient
): Promise<ContadoresAnunciosViaje> {
  const vacio: ContadoresAnunciosViaje = {
    todas: 0,
    activa: 0,
    reservada: 0,
    cancelada: 0,
    caducada: 0,
  };
  const { data, error } = await admin
    .from("rutas_conductores")
    .select("estado")
    .neq("estado", "completada");

  if (error) {
    console.error("[contar-anuncios-viaje]", error.message);
    return vacio;
  }

  const counts = { ...vacio };
  for (const row of data ?? []) {
    const e = row.estado as keyof ContadoresAnunciosViaje;
    counts.todas += 1;
    if (e === "activa" || e === "reservada" || e === "cancelada" || e === "caducada") {
      counts[e] += 1;
    }
  }
  return counts;
}
