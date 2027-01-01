import { createClient } from "@/lib/supabase/server";
import { getRequestOrigin } from "./origin";
import { getStripeServer, isStripeConfigured } from "./server";
import {
  HREF_IDENTIDAD_CUENTA,
  identidadListaParaPagar,
} from "@/lib/identidad-pago";
import { desglosePago, type FilaDesglosePago } from "@/lib/precios/desglose-pago";
import { aplicarDescuentoPrimerViajeAlLote } from "@/lib/descuentos/aplicar-primer-viaje";
import { createAdminClient } from "@/lib/supabase/admin";
import type { OfertaDesglose } from "@/lib/solicitud-viaje";

export type CreateTripCheckoutResult =
  | { ok: true; url: string }
  | { ok: false; error: string; redirectTo?: string };

export async function createTripCheckoutSession(
  reservaId: string
): Promise<CreateTripCheckoutResult> {
  if (!isStripeConfigured()) {
    return { ok: false, error: "Stripe no configurado en el servidor." };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { ok: false, error: "Debes iniciar sesión." };
  }

  const { data: perfilIdentidad } = await supabase
    .from("profiles")
    .select("phone, documento_identidad")
    .eq("id", user.id)
    .maybeSingle();

  const identidad = identidadListaParaPagar(perfilIdentidad ?? {});
  if (!identidad.ok) {
    return {
      ok: false,
      error: identidad.error,
      redirectTo: HREF_IDENTIDAD_CUENTA,
    };
  }

  const { data: reserva, error } = await supabase
    .from("reservas")
    .select(
      "id, cliente_id, precio_neto, precio_total, tipo, cantidad, bulto_descripcion, oferta_precio_id, estado, ruta_conductor_id, created_at"
    )
    .eq("id", reservaId)
    .single();

  if (error || !reserva) {
    return { ok: false, error: "Reserva no encontrada." };
  }

  if (reserva.cliente_id !== user.id) {
    return { ok: false, error: "No autorizado." };
  }

  if (reserva.estado !== "pendiente_pago") {
    return { ok: false, error: "Esta reserva ya no está pendiente de pago." };
  }

  if (reserva.ruta_conductor_id) {
    const { data: rutaPago } = await supabase
      .from("rutas_conductores")
      .select("estado, fecha_salida, fecha_llegada_prevista")
      .eq("id", reserva.ruta_conductor_id)
      .maybeSingle();
    if (
      rutaPago &&
      rutaPago.estado !== "activa" &&
      rutaPago.estado !== "reservada"
    ) {
      return {
        ok: false,
        error: "Este viaje ya no acepta pagos. La reserva ha caducado.",
      };
    }
    const marca =
      rutaPago?.fecha_llegada_prevista || rutaPago?.fecha_salida || "";
    if (marca && new Date(String(marca)).getTime() < Date.now()) {
      return {
        ok: false,
        error: "Este viaje ya ha salido. No se puede completar el pago.",
      };
    }
  }

  type Cobro = FilaDesglosePago & {
    id: string;
    oferta_precio_id: string | null;
  };
  let cobros: Cobro[] = [
    {
      id: reserva.id,
      tipo: reserva.tipo,
      precio_neto: Number(reserva.precio_neto),
      precio_total: Number(reserva.precio_total),
      cantidad: Number(reserva.cantidad) || 1,
      bulto_descripcion: reserva.bulto_descripcion,
      oferta_precio_id: reserva.oferta_precio_id,
    },
  ];
  if (reserva.ruta_conductor_id) {
    const { data: hermanas } = await supabase
      .from("reservas")
      .select(
        "id, precio_neto, precio_total, tipo, cantidad, bulto_descripcion, oferta_precio_id, created_at"
      )
      .eq("cliente_id", user.id)
      .eq("ruta_conductor_id", reserva.ruta_conductor_id)
      .eq("estado", "pendiente_pago");
    if (hermanas && hermanas.length > 0) {
      const { filtrarMismoLotePendientePago } = await import(
        "@/lib/reservas/mismo-lote-pago"
      );
      const delLote = filtrarMismoLotePendientePago(
        {
          id: reserva.id,
          created_at: reserva.created_at,
          tipo: reserva.tipo,
        },
        hermanas.map((r) => ({
          id: r.id,
          created_at: r.created_at,
          tipo: r.tipo,
        }))
      );
      const idsLote = new Set(delLote.map((r) => r.id));
      cobros = hermanas
        .filter((r) => idsLote.has(r.id))
        .map((r) => ({
          id: r.id,
          tipo: r.tipo,
          precio_neto: Number(r.precio_neto),
          precio_total: Number(r.precio_total),
          cantidad: Number(r.cantidad) || 1,
          bulto_descripcion: r.bulto_descripcion,
          oferta_precio_id: r.oferta_precio_id,
        }));
    }
  }

  const idsCobro = cobros.map((fila) => fila.id);
  const { devolverDescuentoBonoSiNoPago, aplicarDescuentoBonoAlLote } =
    await import("@/lib/bono-descuento");
  await devolverDescuentoBonoSiNoPago(user.id, idsCobro);
  await aplicarDescuentoPrimerViajeAlLote(user.id, idsCobro);
  await aplicarDescuentoBonoAlLote(user.id, idsCobro);
  const adminPrecio = createAdminClient();
  if (adminPrecio) {
    const { data: cobrosActualizados } = await adminPrecio
      .from("reservas")
      .select(
        "id, precio_neto, precio_total, tipo, cantidad, bulto_descripcion, oferta_precio_id"
      )
      .in(
        "id",
        cobros.map((fila) => fila.id)
      )
      .eq("estado", "pendiente_pago");
    if (cobrosActualizados && cobrosActualizados.length > 0) {
      const porId = new Map(cobros.map((fila) => [fila.id, fila]));
      cobros = cobrosActualizados.map((r) => ({
        id: r.id,
        tipo: r.tipo,
        precio_neto: Number(r.precio_neto),
        precio_total: Number(r.precio_total),
        cantidad: Number(r.cantidad) || 1,
        bulto_descripcion: r.bulto_descripcion,
        oferta_precio_id: r.oferta_precio_id,
        desglose: porId.get(r.id)?.desglose,
      }));
    }
  }

  const ofertaIds = cobros
    .map((fila) => fila.oferta_precio_id)
    .filter((id): id is string => Boolean(id));
  if (ofertaIds.length > 0) {
    const { data: ofertas } = await supabase
      .from("ofertas_precio")
      .select("id, desglose")
      .in("id", ofertaIds);
    const porId = new Map(
      (ofertas ?? []).map((oferta) => [
        oferta.id,
        (oferta.desglose as OfertaDesglose | null) ?? null,
      ])
    );
    cobros = cobros.map((fila) => ({
      ...fila,
      desglose: fila.oferta_precio_id ? porId.get(fila.oferta_precio_id) : null,
    }));
  }

  const { lineas } = desglosePago(cobros);
  const origin = await getRequestOrigin();
  const stripe = getStripeServer();
  const reservaIds = cobros.map((r) => r.id).join(",");
  const metadata = {
    user_id: user.id,
    reserva_id: reservaId,
    reserva_ids: reservaIds,
    tipo: "cobro_viaje",
  };

  // Cierra páginas de pago abiertas de esta reserva: si alguien paga
  // una antigua, el importe puede no cuadrar.
  try {
    const abiertas = await stripe.checkout.sessions.list({
      limit: 20,
      created: {
        gte: Math.floor(new Date(reserva.created_at).getTime() / 1000) - 60,
      },
    });
    for (const vieja of abiertas.data) {
      if (vieja.status !== "open") continue;
      if (vieja.mode !== "payment") continue;
      if (!checkoutCubreReserva(vieja, reservaId)) continue;
      try {
        await stripe.checkout.sessions.expire(vieja.id);
      } catch (err) {
        console.error("[checkout] expire vieja", vieja.id, err);
      }
    }
  } catch (err) {
    console.error("[checkout] listar sesiones abiertas", err);
  }

  let session;
  try {
    const { PENDIENTE_PAGO_MINUTOS } = await import("@/lib/constants");
    // Stripe exige entre 30 min y 24 h.
    const minutosCheckout = Math.max(30, PENDIENTE_PAGO_MINUTOS);
    session = await stripe.checkout.sessions.create({
      mode: "payment",
      payment_method_types: ["card"],
      expires_at: Math.floor(Date.now() / 1000) + minutosCheckout * 60,
      line_items: lineas.map((linea) => ({
        quantity: 1,
        price_data: {
          currency: "eur",
          unit_amount: linea.centimos,
          product_data: {
            name: linea.concepto,
          },
        },
      })),
      metadata,
      payment_intent_data: { metadata },
      success_url: `${origin}/reservas/${reservaId}?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/reservas/${reservaId}?cancelado=1`,
    });
  } catch (err) {
    console.error("[checkout] sesion", err);
    return {
      ok: false,
      error: "No se pudo abrir la página de la tarjeta. Prueba otra vez.",
    };
  }

  if (!session.url) {
    return { ok: false, error: "No se pudo iniciar el pago." };
  }

  return { ok: true, url: session.url };
}

function checkoutCubreReserva(
  session: { metadata?: Record<string, string> | null },
  reservaId: string
): boolean {
  const ids = (
    session.metadata?.reserva_ids ||
    session.metadata?.reserva_id ||
    ""
  )
    .split(",")
    .map((id) => id.trim())
    .filter(Boolean);
  return ids.includes(reservaId) || session.metadata?.reserva_id === reservaId;
}

async function aplicarCobroAReserva(
  paymentIntentId: string,
  reservaId: string
): Promise<{ error?: string }> {
  const { confirmarPagoViajeDesdeIntent } = await import(
    "@/lib/reservas/payment"
  );
  return confirmarPagoViajeDesdeIntent(paymentIntentId, reservaId);
}

export async function completeTripCheckout(
  checkoutSessionId: string,
  reservaId: string
): Promise<{ error?: string }> {
  if (!isStripeConfigured()) {
    return { error: "Stripe no configurado." };
  }

  try {
    const stripe = getStripeServer();
    const session = await stripe.checkout.sessions.retrieve(checkoutSessionId, {
      expand: ["payment_intent"],
    });

    if (session.payment_status !== "paid") {
      return { error: "El pago no se ha completado." };
    }

    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return { error: "Debes iniciar sesión." };
    }

    const cubre = checkoutCubreReserva(session, reservaId);
    const esDelUsuario = session.metadata?.user_id === user.id;
    // Tiene que ser ESTE pago de ESTA reserva (no otro cobro del mismo usuario).
    if (!cubre || !esDelUsuario) {
      return { error: "Reserva no válida." };
    }

    const paymentIntentId =
      typeof session.payment_intent === "string"
        ? session.payment_intent
        : session.payment_intent?.id;

    if (!paymentIntentId) {
      return { error: "No se pudo verificar el pago." };
    }

    const { confirmarPagoViajeDesdeIntent } = await import(
      "@/lib/reservas/payment"
    );
    // Comprobar importe: evita confirmar un viaje caro con un pago barato.
    const result = await confirmarPagoViajeDesdeIntent(
      paymentIntentId,
      reservaId,
      { saltarImporte: false }
    );
    if (result.error) {
      console.error("[completeTripCheckout]", result.error, {
        checkoutSessionId,
        reservaId,
      });
    }
    return result;
  } catch (err) {
    console.error("[completeTripCheckout]", err);
    return { error: "No se pudo verificar el pago." };
  }
}

/** Busca un cobro ya hecho de esta reserva y lo confirma. */
export async function recuperarPagoPendiente(
  reservaId: string,
  opts?: { permitirListado?: boolean }
): Promise<{ recovered?: boolean; error?: string }> {
  if (!isStripeConfigured()) return { recovered: false };
  if (!opts?.permitirListado) return { recovered: false };

  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    const idsBuscar = new Set<string>([reservaId]);
    let importeCents: number | null = null;
    let createdAt: string | null = null;
    if (user) {
      const { data: vista } = await supabase
        .from("reservas")
        .select("id, cliente_id, ruta_conductor_id, precio_total, created_at")
        .eq("id", reservaId)
        .maybeSingle();
      createdAt = vista?.created_at ?? null;
      if (vista?.ruta_conductor_id && vista.cliente_id === user.id) {
        const { data: hermanas } = await supabase
          .from("reservas")
          .select("id, precio_total")
          .eq("cliente_id", user.id)
          .eq("ruta_conductor_id", vista.ruta_conductor_id)
          .eq("estado", "pendiente_pago");
        if (hermanas && hermanas.length > 0) {
          for (const item of hermanas) idsBuscar.add(item.id);
          importeCents = hermanas.reduce(
            (sum, item) => sum + Math.round(Number(item.precio_total) * 100),
            0
          );
        }
      }
    }

    const stripe = getStripeServer();
    const ids = [...idsBuscar];
    const createdGte = createdAt
      ? Math.floor(new Date(createdAt).getTime() / 1000)
      : Math.floor(Date.now() / 1000) - 14 * 24 * 60 * 60;
    const sesiones = await stripe.checkout.sessions.list({
      limit: 30,
      created: { gte: createdGte },
    });
    const sesionCobrada = sesiones.data.find(
      (item) =>
        item.payment_status === "paid" &&
        item.mode === "payment" &&
        checkoutCubreReserva(item, reservaId)
    );
    if (sesionCobrada) {
      const paymentIntentId =
        typeof sesionCobrada.payment_intent === "string"
          ? sesionCobrada.payment_intent
          : sesionCobrada.payment_intent?.id;
      if (paymentIntentId) {
        const { confirmarPagoViajeDesdeIntent } = await import(
          "@/lib/reservas/payment"
        );
        // Siempre comprobar importe: evita confirmar plaza+bulto con cobro solo de plaza.
        const result = await confirmarPagoViajeDesdeIntent(
          paymentIntentId,
          reservaId,
          { saltarImporte: false }
        );
        if (!result.error) return { recovered: true };
        if (result.error) {
          return { recovered: false, error: result.error };
        }
      }
    }

    const { cobroExactamenteDeEstasReservas } = await import(
      "@/lib/stripe/cobro-reserva"
    );
    const intents = await stripe.paymentIntents.list({
      limit: 100,
      created: { gte: createdGte },
    });
    const cobrados = intents.data.filter(
      (item) => item.status === "succeeded" && item.currency === "eur"
    );
    // Exactamente estas reservas + mismo importe (si lo conocemos).
    const intent = cobrados.find((item) => {
      if (
        !cobroExactamenteDeEstasReservas(
          { status: item.status, metadata: item.metadata },
          ids
        )
      ) {
        return false;
      }
      if (importeCents === null) return true;
      return Math.abs(item.amount - importeCents) <= 2;
    });
    if (!intent) {
      return { recovered: false, error: "No se encontró el cobro." };
    }
    const { confirmarPagoViajeDesdeIntent } = await import(
      "@/lib/reservas/payment"
    );
    const result = await confirmarPagoViajeDesdeIntent(intent.id, reservaId, {
      saltarImporte: false,
    });
    if (result.error) return { recovered: false, error: result.error };
    return { recovered: true };
  } catch (err) {
    console.error("[recuperarPagoPendiente]", err);
    return { recovered: false, error: "No se pudo comprobar el pago ya hecho." };
  }
}
