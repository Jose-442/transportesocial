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
    .in("estado", ["activa", "reservada"])
    .gte("fecha_llegada_prevista", new Date().toISOString());

  if (error) {
    console.error("[contar-viajes-activos]", error.message);
    return 0;
  }
  return count ?? 0;
}
