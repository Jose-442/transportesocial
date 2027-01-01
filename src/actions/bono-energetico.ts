"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  guardarBonoDeReserva,
  intentarValidarBono,
} from "@/lib/bono-energetico-guardar";
import type { Reserva } from "@/types/database";

const ESTADOS_CONFIRMAR = new Set([
  "confirmada",
  "en_transito",
  "entregado",
  "liberado",
]);

export async function confirmarMomentoBono(
  reservaId: string,
  momento: "salida" | "llegada"
): Promise<void> {
  if (momento !== "salida" && momento !== "llegada") return;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return;

  const { data } = await supabase
    .from("reservas")
    .select("*")
    .eq("id", reservaId)
    .maybeSingle();
  if (!data) return;
  const reserva = data as Reserva;
  if (reserva.cliente_id !== user.id && reserva.transportista_id !== user.id) {
    return;
  }
  if (!ESTADOS_CONFIRMAR.has(reserva.estado)) return;

  let salidaIso = reserva.fecha_llegada_prevista;
  if (reserva.ruta_conductor_id) {
    const { data: ruta } = await supabase
      .from("rutas_conductores")
      .select("fecha_llegada_prevista")
      .eq("id", reserva.ruta_conductor_id)
      .maybeSingle();
    if (ruta?.fecha_llegada_prevista) {
      salidaIso = String(ruta.fecha_llegada_prevista);
    }
  }
  const salidaMs = new Date(salidaIso).getTime();
  if (momento === "salida" && Number.isFinite(salidaMs)) {
    if (Date.now() < salidaMs - 12 * 60 * 60 * 1000) return;
  }
  if (momento === "llegada" && Number.isFinite(salidaMs) && Date.now() < salidaMs) {
    return;
  }

  await guardarBonoDeReserva(reservaId);

  const admin = createAdminClient();
  if (!admin) return;

  const { data: bono } = await admin
    .from("bonos_energeticos")
    .select("id, estado, cliente_id, transportista_id")
    .eq("reserva_id", reservaId)
    .maybeSingle();
  if (!bono || bono.estado !== "pendiente") return;
  if (bono.cliente_id !== user.id && bono.transportista_id !== user.id) return;

  if (momento === "llegada") {
    const { data: salida } = await admin
      .from("bonos_confirmaciones")
      .select("id")
      .eq("bono_id", bono.id)
      .eq("user_id", user.id)
      .eq("momento", "salida")
      .maybeSingle();
    if (!salida) return;
  }

  const { error } = await admin.from("bonos_confirmaciones").insert({
    bono_id: bono.id,
    user_id: user.id,
    momento,
  });
  if (error && !/duplicate|unique/i.test(error.message)) {
    console.error("[bono] confirmar", error.message);
    return;
  }

  await intentarValidarBono(reservaId);
  revalidatePath(`/reservas/${reservaId}`);
  revalidatePath("/cuenta");
}
