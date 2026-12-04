"use client";

import { createClient } from "@/lib/supabase/client";
import { syncBorradoresConCuenta } from "@/lib/form-draft";

/** Identifica la cuenta activa y tira borradores de otra persona. */
export async function sincronizarCuentaBorradores(): Promise<string> {
  const supabase = createClient();
  const { data } = await supabase.auth.getUser();
  let uid = data.user?.id ?? "";
  // Al volver del banco a veces getUser llega vacío un instante.
  if (!uid) {
    const { data: sesion } = await supabase.auth.getSession();
    uid = sesion.session?.user?.id ?? "";
  }
  if (!uid) {
    // Sin usuario claro: no tocar borradores (evita vaciar tras Stripe).
    return "";
  }
  syncBorradoresConCuenta(uid);
  return uid;
}
