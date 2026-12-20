import type { SupabaseClient } from "@supabase/supabase-js";
import { centimosAEuros } from "@/lib/reservas/cancelacion";
import { crearNotificacion } from "@/lib/reservas/notify";
import { formatEur } from "@/lib/pricing";

type AdminClient = SupabaseClient;

async function comisionStripeDelIntent(intentId: string): Promise<number> {
  const { getStripeServer } = await import("@/lib/stripe/server");
  const stripe = getStripeServer();
  const pi = await stripe.paymentIntents.retrieve(intentId);
  const chargeId =
    typeof pi.latest_charge === "string"
      ? pi.latest_charge
      : pi.latest_charge?.id;
  if (!chargeId) return 0;
  const cargo = await stripe.charges.retrieve(chargeId, {
    expand: ["balance_transaction"],
  });
  const bt = cargo.balance_transaction;
  if (!bt) return 0;
  if (typeof bt === "string") {
    const completa = await stripe.balanceTransactions.retrieve(bt);
    return Math.max(0, completa.fee ?? 0);
  }
  return Math.max(0, bt.fee ?? 0);
}

/**
 * Si el conductor rechaza o deja expirar, se le carga en saldo
 * (puede quedar negativo) la comisión de Stripe de ese cobro.
 * Al liberar el siguiente viaje, liberarPagoConductor descuenta esa deuda.
 */
export async function cargarComisionStripeAlConductor(
  admin: AdminClient,
  opts: {
    conductorId: string;
    reservaId: string;
    motivo: "rechazo" | "expiracion";
  }
): Promise<{ cobradoEur: number }> {
  const { data: txsCargo } = await admin
    .from("transacciones")
    .select("id, stripe_payment_intent_id, metadata")
    .eq("reserva_id", opts.reservaId)
    .eq("tipo", "cobro_viaje")
    .order("created_at", { ascending: false })
    .limit(5);
  const tx =
    (txsCargo ?? []).find((fila) => Boolean(fila.stripe_payment_intent_id)) ??
    null;

  if (!tx?.stripe_payment_intent_id) return { cobradoEur: 0 };

  const meta =
    tx.metadata && typeof tx.metadata === "object" && !Array.isArray(tx.metadata)
      ? (tx.metadata as Record<string, unknown>)
      : {};
  const ya = Number(meta.cargo_comision_stripe_conductor_eur);
  if (Number.isFinite(ya) && ya > 0) {
    return { cobradoEur: ya };
  }

  // Mismo PaymentIntent (plaza+bulto): la comisión del banco solo una vez.
  const { data: hermanasTx } = await admin
    .from("transacciones")
    .select("id, metadata")
    .eq("stripe_payment_intent_id", tx.stripe_payment_intent_id)
    .eq("tipo", "cobro_viaje");
  for (const hermana of hermanasTx ?? []) {
    const m =
      hermana.metadata &&
      typeof hermana.metadata === "object" &&
      !Array.isArray(hermana.metadata)
        ? (hermana.metadata as Record<string, unknown>)
        : {};
    const cobrado = Number(m.cargo_comision_stripe_conductor_eur);
    if (Number.isFinite(cobrado) && cobrado > 0) {
      return { cobradoEur: cobrado };
    }
  }

  let feeCents = 0;
  try {
    feeCents = await comisionStripeDelIntent(tx.stripe_payment_intent_id);
  } catch (err) {
    console.error("[cargo-stripe-conductor] fee", err);
    return { cobradoEur: 0 };
  }
  if (feeCents < 1) return { cobradoEur: 0 };

  const cobradoEur = centimosAEuros(feeCents);

  const { sumarSaldoAcumulado } = await import("@/lib/cuenta/sumar-saldo");
  const saldo = await sumarSaldoAcumulado(
    admin,
    opts.conductorId,
    -cobradoEur
  );
  if (saldo.error) {
    console.error("[cargo-stripe-conductor] saldo", saldo.error);
    return { cobradoEur: 0 };
  }

  await admin
    .from("transacciones")
    .update({
      metadata: {
        ...meta,
        cargo_comision_stripe_conductor_eur: cobradoEur,
        cargo_comision_stripe_motivo: opts.motivo,
      },
    })
    .eq("id", tx.id);

  const frase =
    opts.motivo === "expiracion"
      ? "No respondiste a tiempo a una reserva."
      : "Has rechazado una reserva ya pagada.";

  await crearNotificacion(admin, {
    user_id: opts.conductorId,
    tipo: opts.motivo === "expiracion" ? "reserva_expirada" : "reserva_rechazada",
    titulo: "Cargo por comisión del banco",
    mensaje: `${frase} Se te cargan ${formatEur(cobradoEur)} (comisión que el banco cobró al que pagó). Se descontarán en el siguiente viaje que cobres.`,
    enlace: `/reservas/${opts.reservaId}`,
  });

  return { cobradoEur };
}
