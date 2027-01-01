import type { SupabaseClient } from "@supabase/supabase-js";

function euros(valor: number): number {
  return Math.round(Number(valor) * 100) / 100;
}

/**
 * Ingresa al conductor los bonos de viajes anteriores, sin comisión,
 * cuando termina otro viaje. El bono de este mismo viaje espera al siguiente.
 * Si el banco no está listo o el envío falla, el saldo se queda.
 */
export async function pagarBonoConductorSiToca(
  admin: SupabaseClient,
  conductorId: string,
  reservaActualId: string
): Promise<void> {
  const { bonosEurosEnabled } = await import("@/lib/bonos-euros-flag");
  if (!bonosEurosEnabled()) return;

  const { data: perfil, error } = await admin
    .from("profiles")
    .select(
      "bono_conductor_eur, stripe_connect_account_id, stripe_connect_payouts_enabled"
    )
    .eq("id", conductorId)
    .maybeSingle();
  if (error) {
    if (!/bono_conductor_eur|schema cache|does not exist/i.test(error.message)) {
      console.error("[bono] leer saldo conductor", error.message);
    }
    return;
  }

  if (
    !perfil?.stripe_connect_account_id ||
    !perfil.stripe_connect_payouts_enabled
  ) {
    return;
  }

  const { data: filas, error: errorBonos } = await admin
    .from("bonos_energeticos")
    .select("id, bono_eur, reserva_id")
    .eq("transportista_id", conductorId)
    .in("estado", ["validado", "pagado"])
    .gt("bono_eur", 0)
    .is("conductor_pagado_en", null)
    .neq("reserva_id", reservaActualId);
  if (errorBonos) {
    if (!/bono_eur|conductor_pagado_en|schema cache|does not exist/i.test(errorBonos.message)) {
      console.error("[bono] leer bonos a pagar", errorBonos.message);
    }
    return;
  }

  const pendientes = (filas ?? []).filter(
    (fila) => String(fila.reserva_id) !== reservaActualId
  );
  const ids = pendientes.map((fila) => String(fila.id)).sort();
  const importeFilas = euros(
    pendientes.reduce((suma, fila) => suma + Number(fila.bono_eur ?? 0), 0)
  );
  const saldo = euros(Number(perfil.bono_conductor_eur ?? 0));
  const aPagar = euros(Math.min(saldo, importeFilas));
  if (ids.length === 0 || aPagar < 0.01) return;

  try {
    const { obtenerCuentaConnect, connectPayoutsActivos, transferirBonoAlConductor } =
      await import("@/lib/stripe/connect");
    const cuenta = await obtenerCuentaConnect(perfil.stripe_connect_account_id);
    if (!connectPayoutsActivos(cuenta)) return;

    await transferirBonoAlConductor({
      amountEur: aPagar,
      destinationAccountId: perfil.stripe_connect_account_id,
      conductorId,
      idempotencyKey: `bono-conductor-${conductorId}-${ids.join("-")}`,
    });

    const marca = new Date().toISOString();
    const { error: errorSaldo } = await admin
      .from("profiles")
      .update({
        bono_conductor_eur: euros(Math.max(0, saldo - aPagar)),
        updated_at: marca,
      })
      .eq("id", conductorId)
      .eq("bono_conductor_eur", saldo);
    if (errorSaldo) {
      console.error("[bono] bajar saldo conductor", errorSaldo.message);
    }

    await admin
      .from("bonos_energeticos")
      .update({ conductor_pagado_en: marca, estado: "pagado" })
      .in("id", ids)
      .is("conductor_pagado_en", null);
  } catch (err) {
    console.error("[bono] pagar conductor", err);
  }
}
