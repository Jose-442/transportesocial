import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";

/**
 * Suma (o resta) al saldo_acumulado en un solo UPDATE atómico.
 * Evita perder cambios si dos procesos leen y escriben a la vez.
 */
export async function sumarSaldoAcumulado(
  admin: SupabaseClient,
  userId: string,
  deltaEur: number
): Promise<{ error?: string; saldo?: number }> {
  const delta = Math.round(Number(deltaEur) * 100) / 100;
  if (!userId || !Number.isFinite(delta) || delta === 0) {
    return { saldo: undefined };
  }
  const { data, error } = await admin.rpc("sumar_saldo_acumulado", {
    p_user_id: userId,
    p_delta: delta,
  });
  if (error) {
    console.error("[saldo] rpc sumar_saldo_acumulado", error.message);
    // Fallback no atómico si aún no está el SQL 092.
    const { data: perfil } = await admin
      .from("profiles")
      .select("saldo_acumulado")
      .eq("id", userId)
      .maybeSingle();
    const actual = Number(perfil?.saldo_acumulado ?? 0);
    const nuevo = Math.round((actual + delta) * 100) / 100;
    const { error: upErr } = await admin
      .from("profiles")
      .update({ saldo_acumulado: nuevo })
      .eq("id", userId);
    if (upErr) return { error: upErr.message };
    return { saldo: nuevo };
  }
  return { saldo: typeof data === "number" ? data : Number(data) };
}
