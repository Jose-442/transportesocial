import type { SupabaseClient } from "@supabase/supabase-js";
import { cerrarChatsReservas } from "@/lib/reservas/chat";
import {
  centimosAEuros,
  eurosACentimos,
  repartoCancelacion,
  type TipoRepartoCancelacion,
} from "@/lib/reservas/cancelacion";
import { ESTADOS_RESERVA_OCUPAN, sincronizarOcupacionRuta } from "@/lib/capacidad/ocupacion";
import type { Reserva } from "@/types/database";

type AdminClient = SupabaseClient;

const ESTADOS_CON_PLAZAS = [
  "pendiente_aprobacion",
  "confirmada",
  "en_transito",
  "entregado",
  "disputa",
] as const;

async function liberarPlazasOferta(
  admin: AdminClient,
  reserva: Pick<
    Reserva,
    "tipo" | "oferta_capacidad_id" | "cantidad" | "estado"
  >
) {
  if (reserva.tipo !== "capacidad_extra" || !reserva.oferta_capacidad_id) {
    return;
  }

  const ocupaba = ESTADOS_CON_PLAZAS.includes(
    reserva.estado as (typeof ESTADOS_CON_PLAZAS)[number]
  );
  // Reintento (cron): la fila ya está cancelado; reabrir oferta si nadie más la ocupa.
  if (!ocupaba && reserva.estado === "cancelado") {
    const { data: otras } = await admin
      .from("reservas")
      .select("id")
      .eq("oferta_capacidad_id", reserva.oferta_capacidad_id)
      .in("estado", [...ESTADOS_CON_PLAZAS])
      .limit(1);
    if ((otras ?? []).length > 0) return;
    const { data: oferta } = await admin
      .from("ofertas_capacidad")
      .select("plazas_totales, tipo")
      .eq("id", reserva.oferta_capacidad_id)
      .single();
    if (!oferta) return;
    await admin
      .from("ofertas_capacidad")
      .update({
        plazas_ocupadas: 0,
        estado: "disponible",
      })
      .eq("id", reserva.oferta_capacidad_id)
      .eq("estado", "agotado");
    return;
  }

  if (!ocupaba) return;

  const { data: oferta } = await admin
    .from("ofertas_capacidad")
    .select("plazas_ocupadas, plazas_totales")
    .eq("id", reserva.oferta_capacidad_id)
    .single();
  if (!oferta) return;

  const cantidad = reserva.cantidad ?? 1;
  const nuevasOcupadas = Math.max(0, oferta.plazas_ocupadas - cantidad);
  await admin
    .from("ofertas_capacidad")
    .update({
      plazas_ocupadas: nuevasOcupadas,
      estado: nuevasOcupadas < oferta.plazas_totales ? "disponible" : "agotado",
    })
    .eq("id", reserva.oferta_capacidad_id);
}

async function reabrirSiQuedaLibre(admin: AdminClient, filas: Reserva[]) {
  const rutaIds = [
    ...new Set(filas.map((fila) => fila.ruta_conductor_id).filter(Boolean)),
  ] as string[];
  for (const rutaId of rutaIds) {
    const { data: otras } = await admin
      .from("reservas")
      .select("id")
      .eq("ruta_conductor_id", rutaId)
      .in("estado", ESTADOS_RESERVA_OCUPAN)
      .limit(1);
    if ((otras ?? []).length > 0) continue;
    await admin
      .from("rutas_conductores")
      .update({ estado: "activa" })
      .eq("id", rutaId)
      .eq("estado", "reservada");
  }

  const bultoIds = [
    ...new Set(filas.map((fila) => fila.anuncio_bulto_id).filter(Boolean)),
  ] as string[];
  for (const bultoId of bultoIds) {
    const { data: otras } = await admin
      .from("reservas")
      .select("id")
      .eq("anuncio_bulto_id", bultoId)
      .in("estado", ESTADOS_RESERVA_OCUPAN)
      .limit(1);
    if ((otras ?? []).length > 0) continue;
    await admin
      .from("anuncios_bultos")
      .update({ estado: "activo" })
      .eq("id", bultoId)
      .eq("estado", "reservado");
  }
}

function metaDe(valor: unknown): Record<string, unknown> {
  return valor && typeof valor === "object" && !Array.isArray(valor)
    ? (valor as Record<string, unknown>)
    : {};
}

async function leerMetaCobros(
  admin: AdminClient,
  intentIds: string[],
  reservaIds: string[]
) {
  if (intentIds.length === 0 || reservaIds.length === 0) return [];
  const { data } = await admin
    .from("transacciones")
    .select("id, stripe_payment_intent_id, metadata")
    .in("stripe_payment_intent_id", intentIds)
    .in("reserva_id", reservaIds)
    .eq("tipo", "cobro_viaje");
  return data ?? [];
}

async function anotarMetaCobros(
  admin: AdminClient,
  intentIds: string[],
  reservaIds: string[],
  patch: Record<string, unknown>
) {
  const filas = await leerMetaCobros(admin, intentIds, reservaIds);
  for (const fila of filas) {
    await admin
      .from("transacciones")
      .update({ metadata: { ...metaDe(fila.metadata), ...patch } })
      .eq("id", fila.id);
  }
}

function escrowTrasCancelacion(
  tipo: TipoRepartoCancelacion
): "reembolsado" | "liberado" {
  return tipo === "total" ? "reembolsado" : "liberado";
}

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
  // A veces expand deja solo el id: hay que leer la transacción.
  if (typeof bt === "string") {
    const completa = await stripe.balanceTransactions.retrieve(bt);
    return Math.max(0, completa.fee ?? 0);
  }
  return Math.max(0, bt.fee ?? 0);
}

export async function aplicarCancelacionPagada(
  admin: AdminClient,
  filas: Reserva[],
  opts: {
    motivo: string;
    tipo: TipoRepartoCancelacion;
    pagarAlConductor: boolean;
    /** El cron termina cancelaciones ya marcadas: no exigir el estado anterior. */
    reintento?: boolean;
  }
): Promise<{ reembolsoEur: number; conductorEur: number }> {
  const ids = filas.map((fila) => fila.id);
  const reparto = repartoCancelacion(filas, opts.tipo);

  const { data: txs, error: errorCobro } = await admin
    .from("transacciones")
    .select("id, reserva_id, stripe_payment_intent_id, estado_escrow, monto")
    .in("reserva_id", ids)
    .eq("tipo", "cobro_viaje");
  if (errorCobro) {
    console.error("[reembolso] lectura cobro", errorCobro.message);
  }

  const porIntent = new Map<
    string,
    { txIds: string[]; reservaIds: string[]; cobradoCents: number; reembolsoCents: number }
  >();

  for (const tx of txs ?? []) {
    if (tx.estado_escrow !== "retenido") continue;
    const intent = String(tx.stripe_payment_intent_id ?? "").trim();
    if (!intent) continue;
    const fila = filas.find((item) => item.id === tx.reserva_id);
    const parte = fila
      ? repartoCancelacion([fila], opts.tipo).reembolsoCents
      : 0;
    const previa = porIntent.get(intent) ?? {
      txIds: [],
      reservaIds: [],
      cobradoCents: 0,
      reembolsoCents: 0,
    };
    previa.txIds.push(tx.id);
    if (tx.reserva_id) previa.reservaIds.push(tx.reserva_id);
    previa.cobradoCents += eurosACentimos(Number(tx.monto));
    previa.reembolsoCents += parte;
    porIntent.set(intent, previa);
  }

  const hayIntentGuardado = (txs ?? []).some((tx) =>
    String(tx.stripe_payment_intent_id ?? "").trim()
  );
  if (porIntent.size === 0 && !hayIntentGuardado && reparto.reembolsoCents > 0) {
    const { cobroDeEstasReservas, reembolsoDesdeCobroStripe } = await import(
      "@/lib/stripe/cobro-reserva"
    );
    const { getStripeServer } = await import("@/lib/stripe/server");
    const stripe = getStripeServer();
    const lista = await stripe.paymentIntents.list({ limit: 100 });
    let pendiente = reparto.reembolsoCents;
    for (const pi of lista.data) {
      if (!cobroDeEstasReservas(pi, ids) || porIntent.has(pi.id)) continue;
      const centimos = pi.amount_received > 0 ? pi.amount_received : pi.amount;
      const devolver = reembolsoDesdeCobroStripe(opts.tipo, centimos, pendiente);
      if (devolver < 1) continue;
      porIntent.set(pi.id, {
        txIds: [],
        reservaIds: [...ids],
        cobradoCents: centimos,
        reembolsoCents: devolver,
      });
      if (opts.tipo !== "total") pendiente -= devolver;
    }
  }

  if (opts.tipo === "viaje_menos_banco") {
    const { getStripeServer } = await import("@/lib/stripe/server");
    const stripe = getStripeServer();
    for (const [intent, grupo] of porIntent) {
      // Lo que queda de verdad en Stripe (tras rebajas parciales), no el monto viejo.
      let cobradoReal = grupo.cobradoCents;
      try {
        const pi = await stripe.paymentIntents.retrieve(intent);
        const bruto = pi.amount_received > 0 ? pi.amount_received : pi.amount;
        const refunds = await stripe.refunds.list({
          payment_intent: intent,
          limit: 100,
        });
        const yaDevuelto = refunds.data
          .filter((r) => r.status !== "canceled" && r.status !== "failed")
          .reduce((sum, r) => sum + r.amount, 0);
        cobradoReal = Math.max(0, bruto - yaDevuelto);
      } catch (err) {
        console.error("[reembolso] saldo Stripe", intent, err);
      }
      grupo.cobradoCents = cobradoReal;
      const fee = await comisionStripeDelIntent(intent);
      grupo.reembolsoCents = Math.max(0, cobradoReal - fee);
      porIntent.set(intent, grupo);
    }
  }

  const hayCobro =
    (txs ?? []).some((tx) => tx.stripe_payment_intent_id) || porIntent.size > 0;
  const reembolsoPedido =
    opts.tipo === "viaje_menos_banco"
      ? [...porIntent.values()].reduce((s, g) => s + g.reembolsoCents, 0)
      : reparto.reembolsoCents;
  if (reembolsoPedido > 0 && !hayCobro) {
    throw new Error("No se ha encontrado el cobro para devolver el dinero.");
  }

  // Primero cancelar en BD: si Stripe falla después, el cron de «pillados» reintenta.
  // Solo si siguen en el estado leído: dos cancelaciones a la vez no mueven el dinero dos veces.
  const ahoraPrevio = new Date().toISOString();
  let cancelarAntes = admin
    .from("reservas")
    .update({
      estado: "cancelado" as const,
      cancelada_en: ahoraPrevio,
      motivo_cancelacion: opts.motivo,
    })
    .in("id", ids);
  // El rechazo del conductor ya deja las filas en «cancelado» antes de devolver.
  const exigirEstado =
    !opts.reintento && filas.every((fila) => fila.estado !== "cancelado");
  if (exigirEstado) {
    const estadosLeidos = [...new Set(filas.map((fila) => fila.estado))];
    cancelarAntes = cancelarAntes
      .in("estado", estadosLeidos)
      .neq("estado", "cancelado");
  }
  const { data: cogidas, error: errorCancelarAntes } =
    await cancelarAntes.select("id");
  if (errorCancelarAntes) {
    console.error("[cancelar] marcar antes de Stripe", errorCancelarAntes.message);
    throw new Error("No se ha podido cancelar la reserva. Prueba otra vez.");
  }
  if (exigirEstado && (cogidas ?? []).length === 0) {
    throw new Error("Esta reserva ya se ha cancelado.");
  }

  const { reembolsarPaymentIntent, reembolsoYaHecho } = await import(
    "@/lib/stripe/refund"
  );

  let transferMitadPendiente: {
    conductorEur: number;
    msg: string | null;
  } | null = null;

  // Antes de Stripe: si el reembolso falla, el cron debe saber el tipo real.
  const intentIdsLote = [...porIntent.keys()];
  const metasPrevias = await leerMetaCobros(admin, intentIdsLote, ids);
  const yaDevueltoPorIntent = new Map<string, number>();
  for (const fila of metasPrevias) {
    const meta = metaDe(fila.metadata);
    const intent = String(fila.stripe_payment_intent_id ?? "").trim();
    if (intent && meta.reembolso_hecho_en) {
      yaDevueltoPorIntent.set(intent, Number(meta.reembolso_cents) || 0);
    }
  }
  await anotarMetaCobros(admin, intentIdsLote, ids, {
    cancelacion_tipo: opts.tipo,
    pagar_al_conductor: Boolean(opts.pagarAlConductor),
  });

  let reembolsoHechoCents = 0;
  for (const [intent, grupo] of porIntent) {
    // Reintento: el reembolso de este cobro ya se hizo (no devolver dos veces).
    if (yaDevueltoPorIntent.has(intent)) {
      reembolsoHechoCents += yaDevueltoPorIntent.get(intent) ?? 0;
      continue;
    }
    const amountCents = Math.min(grupo.reembolsoCents, grupo.cobradoCents);
    if (amountCents < 1) continue;
    const esTotal = amountCents >= grupo.cobradoCents;
    try {
      await reembolsarPaymentIntent(intent, {
        ...(esTotal ? {} : { amountCents }),
        idempotencyKey: `cancelacion-${intent}-${opts.tipo}`,
      });
      reembolsoHechoCents += amountCents;
    } catch (err) {
      if (!reembolsoYaHecho(err)) throw err;
      reembolsoHechoCents += amountCents;
    }
    await anotarMetaCobros(admin, [intent], ids, {
      reembolso_hecho_en: new Date().toISOString(),
      reembolso_cents: amountCents,
    });
    if (
      (opts.tipo === "viaje_sin_gastos" || opts.tipo === "viaje_menos_banco") &&
      !esTotal
    ) {
      try {
        const { anotarTresPartesEnStripe } = await import(
          "@/lib/stripe/anotar-partes"
        );
        await anotarTresPartesEnStripe(intent);
      } catch (err) {
        console.error("[reembolso] anotar partes", err);
      }
    }
  }

  if (
    opts.pagarAlConductor &&
    porIntent.size > 0 &&
    reparto.conductorCents > 0
  ) {
    const idsOrdenados = [...ids].filter(Boolean).sort();
    const conductorId = filas[0]?.transportista_id;
    const reservaIdClave = idsOrdenados[0] ?? filas[0]?.id;
    const conductorEur = centimosAEuros(reparto.conductorCents);
    const intentId = [...porIntent.keys()][0];
    if (conductorId && conductorEur >= 0.01) {
      const { data: perfil } = await admin
        .from("profiles")
        .select(
          "saldo_acumulado, stripe_connect_account_id, stripe_connect_payouts_enabled"
        )
        .eq("id", conductorId)
        .single();

      const bancoListo =
        Boolean(perfil?.stripe_connect_account_id) &&
        Boolean(perfil?.stripe_connect_payouts_enabled) &&
        Boolean(intentId) &&
        Boolean(reservaIdClave);

      let transferido = false;
      // Si Stripe falla tras intentar: dejar retenido para el cron (no perder la mitad).
      let intentoTransferencia = false;
      let transferFallidoMsg: string | null = null;
      if (bancoListo) {
        try {
          const {
            transferirAlConductor,
            obtenerCuentaConnect,
            connectPayoutsActivos,
          } = await import("@/lib/stripe/connect");
          const account = await obtenerCuentaConnect(
            perfil!.stripe_connect_account_id!
          );
          if (connectPayoutsActivos(account)) {
            intentoTransferencia = true;
            await transferirAlConductor({
              amountEur: conductorEur,
              destinationAccountId: perfil!.stripe_connect_account_id!,
              paymentIntentId: intentId!,
              reservaId: reservaIdClave!,
              // Clave estable por cobro (no por filas[0] suelto) → no paga dos veces.
              idempotencyKey: `cancel-mitad-${intentId}`,
            });
            transferido = true;
          }
        } catch (err) {
          console.error("[cancelar] transfer mitad conductor", err);
          transferido = false;
          transferFallidoMsg =
            err instanceof Error ? err.message.slice(0, 200) : "error";
        }
      }

      if (!transferido && !intentoTransferencia) {
        // Sin banco o cuenta Stripe aún no lista: saldo atómico.
        const { sumarSaldoAcumulado } = await import("@/lib/cuenta/sumar-saldo");
        await sumarSaldoAcumulado(admin, conductorId, conductorEur);
      } else if (!transferido && intentoTransferencia) {
        transferMitadPendiente = {
          conductorEur,
          msg: transferFallidoMsg,
        };
      }
    }
  }

  const txIds = [...porIntent.values()].flatMap((grupo) => grupo.txIds);
  const intentIds = [...porIntent.keys()];
  const metaCancel = {
    cancelacion_tipo: opts.tipo,
    pagar_al_conductor: Boolean(opts.pagarAlConductor),
    ...(transferMitadPendiente
      ? {
          transfer_mitad_pendiente: true,
          transfer_fallido_en: new Date().toISOString(),
          transfer_fallido_msg: transferMitadPendiente.msg,
          conductor_eur_pendiente: transferMitadPendiente.conductorEur,
        }
      : { transfer_mitad_pendiente: false }),
  };

  await anotarMetaCobros(admin, intentIds, ids, metaCancel);

  // Si la mitad al conductor falló: dejar retenido para reintento (no marcar liberado).
  const escrow = transferMitadPendiente
    ? ("retenido" as const)
    : escrowTrasCancelacion(opts.tipo);
  if (txIds.length > 0) {
    await admin
      .from("transacciones")
      .update({ estado_escrow: escrow })
      .in("id", txIds);
  }
  // Solo las transacciones de ESTE lote (no todo el PI si hubiera otra reserva).
  if (intentIds.length > 0 && ids.length > 0) {
    await admin
      .from("transacciones")
      .update({ estado_escrow: escrow })
      .in("stripe_payment_intent_id", intentIds)
      .in("reserva_id", ids);
  }

  const reembolsoEurGuardar = centimosAEuros(
    opts.tipo === "viaje_menos_banco"
      ? reembolsoHechoCents
      : reparto.reembolsoCents
  );
  const ahora = ahoraPrevio;
  const cambios = {
    estado: "cancelado" as const,
    cancelada_en: ahora,
    motivo_cancelacion: opts.motivo,
  };
  // Una sola cifra en la reserva principal (si no, Pagos sumaría dos veces).
  // Se guarda también en hermanas del lote para que la ficha muestre la cifra real.
  const idReembolso = ids[0];
  if (idReembolso && reembolsoEurGuardar > 0) {
    const { error: errorReembolso } = await admin
      .from("reservas")
      .update({ reembolso_eur: reembolsoEurGuardar })
      .eq("id", idReembolso);
    if (errorReembolso) {
      console.error("[cancelar] guardar reembolso", errorReembolso.message);
    }
  }

  const todasCanceladas = (vistas: { id: string; estado: string }[] | null) =>
    ids.every((id) =>
      (vistas ?? []).some((fila) => fila.id === id && fila.estado === "cancelado")
    );

  // Primero con la clave de servicio: el cron no tiene sesión de usuario.
  const { data: vistasAdmin } = await admin
    .from("reservas")
    .select("id, estado")
    .in("id", ids);
  if (!todasCanceladas(vistasAdmin)) {
    const { createClient } = await import("@/lib/supabase/server");
    const usuario = await createClient();
    const { data: vistas } = await usuario
      .from("reservas")
      .select("id, estado")
      .in("id", ids);
    const faltan = ids.filter(
      (id) =>
        !(vistas ?? []).some(
          (fila) => fila.id === id && fila.estado === "cancelado"
        )
    );
    if (faltan.length > 0) {
      const { error: errorUsuario } = await usuario
        .from("reservas")
        .update(cambios)
        .in("id", faltan);
      if (errorUsuario) {
        console.error("[cancelar] guardar usuario", errorUsuario.message);
      }
    }

    const { data: despues } = await usuario
      .from("reservas")
      .select("id, estado")
      .in("id", ids);
    if (!todasCanceladas(despues)) {
      throw new Error("No se ha podido cancelar la reserva. Prueba otra vez.");
    }
  }

  for (const fila of filas) {
    await liberarPlazasOferta(admin, fila);
  }
  const rutaIds = [
    ...new Set(filas.map((fila) => fila.ruta_conductor_id).filter(Boolean)),
  ] as string[];
  for (const rutaId of rutaIds) {
    await sincronizarOcupacionRuta(admin, rutaId);
  }
  await reabrirSiQuedaLibre(admin, filas);
  await cerrarChatsReservas(admin, ids);
  try {
    const { devolverDescuentoBonoSiViajeCancelado } = await import(
      "@/lib/bono-descuento"
    );
    await devolverDescuentoBonoSiViajeCancelado(ids);
  } catch (err) {
    console.error("[bono] devolver descuento tras cancelar", err);
  }

  return {
    reembolsoEur: centimosAEuros(
      opts.tipo === "viaje_menos_banco"
        ? reembolsoHechoCents
        : reparto.reembolsoCents
    ),
    conductorEur: centimosAEuros(reparto.conductorCents),
  };
}
