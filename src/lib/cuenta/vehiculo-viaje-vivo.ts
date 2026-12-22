import type { SupabaseClient } from "@supabase/supabase-js";

/** Viaje publicado que sigue vivo: activo o ya reservado. */
export async function tieneViajePublicadoVivo(
  supabase: SupabaseClient,
  userId: string
): Promise<boolean> {
  const { count, error } = await supabase
    .from("rutas_conductores")
    .select("id", { count: "exact", head: true })
    .eq("user_id", userId)
    .in("estado", ["activa", "reservada"]);

  if (error) {
    console.error("[vehiculo-viaje-vivo]", error.message);
    return true;
  }
  return (count ?? 0) > 0;
}
