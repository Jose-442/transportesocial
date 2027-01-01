import type { SupabaseClient } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { CONDUCTOR_APPROVAL_HOURS, REVIEW_WINDOW_DAYS } from "@/lib/constants";
import { avisarClientePagoHecho } from "@/lib/email/avisar-cliente-reserva";
import { enSegundoPlano } from "@/lib/en-segundo-plano";
import { crearNotificacion } from "@/lib/reservas/notify";
import { mismoCobroViaje, omitirAvisoPlazaEnLote } from "@/lib/reservas/aviso-viaje";
import {
  mensajeAvisoConductorConfirmada,
  mensajeAvisoConductorPendiente,
} from "@/lib/reservas/rebaja";
import { horasAprobacionConductor } from "@/lib/reservas/timing";
import { plazoResenaDesde } from "@/lib/resenas/visibility";
import { getStripeServer } from "@/lib/stripe/server";
import {
  ESTADOS_RESERVA_OCUPAN,
  sincronizarOcupacionRuta,
} from "@/lib/capacidad/ocupacion";
import type { Reserva } from "@/types/database";

type AdminClient = SupabaseClient;

/** Estados en los que el conductor debe ver aviso tras el cobro. */
const ESTADOS_AVISO_TRAS_PAGO: Reserva["estado"][] = [
  "pendiente_aprobacion",
  "confirmada",
  "pagado_escrow",
  "en_transito",
  "entregado",
  "disputa",
];

type FilaPagoViaje = {
  id: string;
  estado: Reserva["estado"];
  tipo: Reserva["tipo"];
};

function eurosToCents(value: number): number {
  return Math.round(Number(value) * 100);
}

function sumaEurosToCents(values: number[]): number {
  return values.reduce((sum, value) => sum + eurosToCents(value), 0);
}

/**
 * Si este PaymentIntent no es el cobro ya guardado de esas reservas,
 * es un segundo pago (otra pestaña) → devolverlo entero.
 */
async function reembolsarSiCobroDuplicado(
  admin: AdminClient | null,
  paymentIntentId: string,
  reservaIds: string[]
): Promise<boolean> {
  const ids = [...new Set(reservaIds.filter(Boolean))];
  if (!paymentIntentId || ids.length === 0) return false;

  if (!admin) return false;

  const { data: txs } = await admin
    .from("transacciones")
    .select("stripe_payment_intent_id")
    .in("reserva_id", ids)
    .eq("tipo", "cobro_viaje");
  let intentGuardado: string | null = null;
  for (const tx of txs ?? []) {
    const pi = String(tx.stripe_payment_intent_id ?? "").trim();
    if (pi) {
      intentGuardado = pi;
      break;
    }
  }

  // Sin cobro guardado aún, o es el mismo: no tocar (evita devolver el bueno en carrera).
  if (!intentGuardado || intentGuardado === paymentIntentId) {
    return false;
  }

  try {
    const stripe = getStripeServer();
    const intent = await stripe.paymentIntents.retrieve(paymentIntentId);
    if (intent.status !== "succeeded") return false;
    const { reembolsarPaymentIntent, reembolsoYaHecho } = await import(
      "@/lib/stripe/refund"
    );
    try {
      await reembolsarPaymentIntent(paymentIntentId, {
        idempotencyKey: `cobro-duplicado-${paymentIntentId}`,
      });
    } catch (err) {
      if (!reembolsoYaHecho(err)) throw err;
    }
    console.info("[pago] reembolso cobro duplicado", paymentIntentId, ids);
    return true;
  } catch (err) {
    console.error("[pago] reembolso cobro duplicado falló", paymentIntentId, err);
    return false;
  }
}

/** Único camino BD tras cobrar: función SECURITY DEFINER confirmar_pago_viaje. */
async function aplicarConfirmarPagoViaje(
  db: SupabaseClient,
  reservaIds: string[],
  paymentIntentId: string,
  horasAprobacion: number = CONDUCTOR_APPROVAL_HOURS
): Promise<{ filas: FilaPagoViaje[]; error?: string }> {
  const ids = [...new Set(reservaIds.filter(Boolean))];
  if (ids.length === 0) {
    return { filas: [], error: "Reserva no encontrada." };
  }

  const { data, error } = await db.rpc("confirmar_pago_viaje", {
    p_reserva_ids: ids,
    p_payment_intent_id: paymentIntentId,
    p_horas_aprobacion: horasAprobacion,
  });

  if (error) {
    console.error("[pago] rpc confirmar_pago_viaje", error.message, ids);
    return { filas: [], error: "No se pudo guardar el pago en la reserva." };
  }

  const filas = (Array.isArray(data) ? data : data ? [data] : []) as FilaPagoViaje[];
  const siguePendiente = filas.some((f) => f.estado === "pendiente_pago");
  if (filas.length === 0 || siguePendiente) {
    return { filas, error: "No se pudo guardar el pago en la reserva." };
  }
  return { filas };
}

export async function confirmarPagoReservas(
  admin: AdminClient,
  paymentIntentId: string,
  reservaIds: string[],
  opts?: { omitirImporte?: boolean }
): Promise<{ error?: string }> {
  const ids = [...new Set(reservaIds.filter(Boolean))];
  if (ids.length === 0) {
    return { error: "Reserva no encontrada." };
  }

  const { data: filas } = await admin.from("reservas").select("*").in("id", ids);
  let reservas = (filas ?? []) as Reserva[];
  if (reservas.length === 0) {
    // La clave de servicio no lee la tabla (va sin Authorization). El cobro sí:
    // la función va con el rol de servicio y guarda el pago igual.
    const aplicado = await aplicarConfirmarPagoViaje(admin, ids, paymentIntentId);
    if (aplicado.error) return { error: aplicado.error };
    // Releer para avisar: sin esto el cobro queda hecho y el conductor sin campanita.
    const { data: tras } = await admin.from("reservas").select("*").in("id", ids);
    reservas = (tras ?? []) as Reserva[];
    if (reservas.length === 0) {
      console.error("[pago] confirmado sin filas para avisar", ids);
      return {};
    }
  }

  const pendientes = reservas.filter((item) => item.estado === "pendiente_pago");
  if (pendientes.length === 0) {
    // Pagó tarde (todo cancelado) o segundo cobro (ya confirmada otra pestaña).
    const todasCanceladas =
      reservas.length > 0 &&
      reservas.every((item) => item.estado === "cancelado");
    if (todasCanceladas) {
      try {
        // Si ya hubo cobro_viaje guardado, no devolver a ciegas el 100 %
        // (pudo cancelarse con retención 18 % / mitad conductor).
        const { data: txsPrevias } = await admin
          .from("transacciones")
          .select("id, estado_escrow")
          .eq("stripe_payment_intent_id", paymentIntentId)
          .eq("tipo", "cobro_viaje")
          .limit(3);
        if ((txsPrevias ?? []).length > 0) {
          return {};
        }
        const { reembolsarPaymentIntent, reembolsoYaHecho } = await import(
          "@/lib/stripe/refund"
        );
        const stripe = getStripeServer();
        const intent = await stripe.paymentIntents.retrieve(paymentIntentId);
        if (intent.status === "succeeded") {
          try {
            await reembolsarPaymentIntent(paymentIntentId, {
              idempotencyKey: `pago-tarde-cancelado-${paymentIntentId}`,
            });
          } catch (err) {
            if (!reembolsoYaHecho(err)) throw err;
          }
        }
      } catch (err) {
        console.error("[pago] reembolso tras cancelado", paymentIntentId, err);
      }
    } else {
      await reembolsarSiCobroDuplicado(admin, paymentIntentId, ids);
      // Ya estaba confirmado (p. ej. webhook antes): asegurar campanita del conductor.
      const porConductor = new Map<string, Reserva[]>();
      for (const r of reservas) {
        if (!ESTADOS_AVISO_TRAS_PAGO.includes(r.estado)) continue;
        const lista = porConductor.get(r.transportista_id) ?? [];
        lista.push(r);
        porConductor.set(r.transportista_id, lista);
      }
      const { asegurarAvisosConductor } = await import("@/lib/reservas/notify");
      for (const [conductorId, lista] of porConductor) {
        await asegurarAvisosConductor(admin, conductorId, lista);
      }
    }
    return {};
  }

  {
    const stripe = getStripeServer();
    const intent = await stripe.paymentIntents.retrieve(paymentIntentId);
    if (intent.status !== "succeeded") {
      return { error: "El pago no se ha completado." };
    }
    if (intent.currency !== "eur") {
      return { error: "Importe de pago no válido." };
    }
    const esperado = sumaEurosToCents(pendientes.map((item) => item.precio_total));
    // Siempre mirar el importe (también desde el webhook).
    if (Math.abs(intent.amount - esperado) > 2) {
      console.error(
        "[pago] importe no cuadra",
        paymentIntentId,
        intent.amount,
        esperado,
        pendientes.map((p) => p.id)
      );
      try {
        const { reembolsarPaymentIntent, reembolsoYaHecho } = await import(
          "@/lib/stripe/refund"
        );
        try {
          await reembolsarPaymentIntent(paymentIntentId, {
            idempotencyKey: `importe-no-valido-${paymentIntentId}`,
          });
        } catch (err) {
          if (!reembolsoYaHecho(err)) throw err;
        }
      } catch (err) {
        console.error("[pago] reembolso importe no válido", paymentIntentId, err);
        return { error: "Importe de pago no válido." };
      }
      // Pago viejo o de otra pestaña: se devuelve el dinero y la reserva
      // sigue pendiente para pagar otra vez. No se anula.
      // {} para que el webhook no reintente en bucle tras el reembolso.
      return {};
    }
  }

  const horasAprobacion = Math.min(
    ...pendientes.map((item) =>
      horasAprobacionConductor(item.fecha_llegada_prevista)
    )
  );
  const aplicado = await aplicarConfirmarPagoViaje(
    admin,
    pendientes.map((item) => item.id),
    paymentIntentId,
    horasAprobacion
  );
  if (aplicado.error) {
    // Carrera: otra pestaña pudo confirmar ya; si este PI sobra, devolverlo.
    await reembolsarSiCobroDuplicado(
      admin,
      paymentIntentId,
      pendientes.map((item) => item.id)
    );
    return { error: aplicado.error };
  }

  // Si este cobro no es el guardado (2.ª pestaña), devolverlo y no avisar otra vez.
  if (
    await reembolsarSiCobroDuplicado(
      admin,
      paymentIntentId,
      pendientes.map((item) => item.id)
    )
  ) {
    return {};
  }

  const clienteDescuento = pendientes[0]?.cliente_id;
  if (clienteDescuento) {
    const { marcarDescuentoPrimerViajePagado } = await import(
      "@/lib/descuentos/aplicar-primer-viaje"
    );
    await marcarDescuentoPrimerViajePagado(clienteDescuento);
  }

  const { data: trasPago } = await admin
    .from("reservas")
    .select("*")
    .in(
      "id",
      pendientes.map((item) => item.id)
    );
  const actualizadas = (trasPago ?? []) as Reserva[];

  for (const item of actualizadas) {
    const omitirAvisos = omitirAvisoPlazaEnLote(actualizadas, item.tipo);
    let aviso: { error?: string } = {};
    if (item.tipo === "bulto_oferta") {
      aviso = await avisarReservaBulto(admin, item);
    } else if (item.tipo === "capacidad_extra") {
      aviso = await avisarReservaCapacidad(admin, item, { omitirAvisos });
    } else {
      aviso = await avisarReservaRuta(admin, item);
    }
    if (aviso.error) return aviso;
  }

  enSegundoPlano("pago-hecho-email", () =>
    avisarClientePagoHecho(admin, actualizadas)
  );

  return {};
}

export async function confirmarPagoViajeDesdeIntent(
  paymentIntentId: string,
  reservaId: string,
  opts?: { saltarImporte?: boolean }
): Promise<{ error?: string }> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return { error: "Debes iniciar sesión." };
  }

  const stripe = getStripeServer();
  const intent = await stripe.paymentIntents.retrieve(paymentIntentId);
  if (intent.status !== "succeeded" || intent.currency !== "eur") {
    return { error: "El pago no se ha completado." };
  }

  const admin = createAdminClient();

  // La reserva la lee quien pagó. La clave de servicio no ve la tabla y
  // devolvía «Reserva no encontrada» con el cobro ya hecho en la tarjeta.
  const { data: vista, error: vistaError } = await supabase
    .from("reservas")
    .select("*")
    .eq("id", reservaId)
    .maybeSingle();
  const principal = vista as Reserva | null;
  if (vistaError || !principal) {
    return { error: "Reserva no encontrada." };
  }
  if (principal.cliente_id !== user.id) {
    return { error: "No autorizado." };
  }

  const idsGrupo = [reservaId];
  if (principal.ruta_conductor_id && principal.estado === "pendiente_pago") {
    const { data: hermanas } = await supabase
      .from("reservas")
      .select("id, tipo, created_at")
      .eq("cliente_id", user.id)
      .eq("ruta_conductor_id", principal.ruta_conductor_id)
      .eq("estado", "pendiente_pago");
    const { filtrarMismoLotePendientePago } = await import(
      "@/lib/reservas/mismo-lote-pago"
    );
    const delLote = filtrarMismoLotePendientePago(principal, hermanas ?? []);
    for (const h of delLote) idsGrupo.push(h.id);
  }

  if (principal.estado !== "pendiente_pago") {
    // Ya aplicada (webhook u otra pestaña): si este cobro es otro, devolverlo.
    if (admin) {
      await reembolsarSiCobroDuplicado(admin, paymentIntentId, idsGrupo);
      // Por si el primer camino confirmó sin crear la campanita del conductor.
      const { data: yaPagadas } = await admin
        .from("reservas")
        .select("*")
        .in("id", [...new Set(idsGrupo)]);
      const filas = (yaPagadas ?? []) as Reserva[];
      const porConductor = new Map<string, Reserva[]>();
      for (const r of filas) {
        if (!ESTADOS_AVISO_TRAS_PAGO.includes(r.estado)) continue;
        const lista = porConductor.get(r.transportista_id) ?? [];
        lista.push(r);
        porConductor.set(r.transportista_id, lista);
      }
      const { asegurarAvisosConductor } = await import("@/lib/reservas/notify");
      for (const [conductorId, lista] of porConductor) {
        await asegurarAvisosConductor(admin, conductorId, lista);
      }
    }
    // Sin revalidatePath: esta función se llama al renderizar la vuelta de Stripe.
    return {};
  }

  if (!opts?.saltarImporte) {
    const { data: filasImporte } = await supabase
      .from("reservas")
      .select("precio_total")
      .in("id", [...new Set(idsGrupo)]);
    const suma = sumaEurosToCents(
      ((filasImporte ?? []) as { precio_total: number }[]).map(
        (item) => item.precio_total
      )
    );
    if (Math.abs(intent.amount - suma) > 2) {
      return { error: "Importe de pago no válido." };
    }
  }

  // Solo el servidor puede llamar confirmar_pago_viaje (SQL 080).
  if (!admin) {
    return { error: "Servidor no configurado." };
  }
  const aplicado = await aplicarConfirmarPagoViaje(
    admin,
    idsGrupo,
    paymentIntentId,
    horasAprobacionConductor(principal.fecha_llegada_prevista)
  );
  if (aplicado.error) return { error: aplicado.error };

  const { data: trasPago } = await supabase
    .from("reservas")
    .select("*")
    .in("id", [...new Set(idsGrupo)]);
  const actualizadas = (trasPago ?? []) as Reserva[];
  const dbAvisos = admin ?? supabase;

  for (const item of actualizadas) {
    const omitirAvisos = omitirAvisoPlazaEnLote(actualizadas, item.tipo);
    let aviso: { error?: string } = {};
    if (item.tipo === "bulto_oferta") {
      aviso = await avisarReservaBulto(dbAvisos, item);
    } else if (item.tipo === "capacidad_extra") {
      aviso = await avisarReservaCapacidad(dbAvisos, item, { omitirAvisos });
    } else {
      aviso = await avisarReservaRuta(dbAvisos, item);
    }
    if (aviso.error) return aviso;
  }

  enSegundoPlano("pago-hecho-email", () =>
    avisarClientePagoHecho(dbAvisos, actualizadas)
  );

  if (principal.ruta_conductor_id) {
    await sincronizarOcupacionRuta(supabase, principal.ruta_conductor_id);
  }

  // Sin revalidatePath aquí: al volver de Stripe se llama en el render de la página.
  // El redirect a /reservas/{id} ya carga datos frescos.
  return {};
}

async function avisarReservaBulto(
  admin: AdminClient,
  r: Reserva
): Promise<{ error?: string }> {
  const a = await crearNotificacion(admin, {
    user_id: r.transportista_id,
    tipo: "reserva_confirmada",
    titulo: "Propuesta pagada",
    mensaje: "Han pagado tu propuesta. Coordina los detalles por el chat.",
    enlace: `/reservas/${r.id}/chat`,
  });
  if (a.error) return a;

  const b = await crearNotificacion(admin, {
    user_id: r.cliente_id,
    tipo: "reserva_confirmada",
    titulo: "Reserva confirmada",
    mensaje: "Pago recibido. Coordina los detalles por el chat.",
    enlace: `/reservas/${r.id}/chat`,
  });
  if (b.error) return b;

  return {};
}

/**
 * Tras pagar: si esta reserva hace que se pasen las plazas,
 * hay que reembolsarla (otra persona llegó antes).
 * Cuenta reservas reales; no se fía del LEAST del contador.
 */
async function estaReservaSobrevende(
  admin: AdminClient,
  ofertaId: string,
  reservaId: string
): Promise<{ error?: string }> {
  const { data: oferta } = await admin
    .from("ofertas_capacidad")
    .select("ruta_conductor_id, plazas_totales, tipo")
    .eq("id", ofertaId)
    .single();

  if (!oferta) {
    return { error: "Oferta no encontrada." };
  }

  if (oferta.ruta_conductor_id) {
    await sincronizarOcupacionRuta(admin, oferta.ruta_conductor_id);
  }

  const { data: filas } = await admin
    .from("reservas")
    .select("id, cantidad, created_at")
    .eq("oferta_capacidad_id", ofertaId)
    .eq("tipo", "capacidad_extra")
    .in("estado", ESTADOS_RESERVA_OCUPAN)
    .order("created_at", { ascending: true })
    .order("id", { ascending: true });

  const lista = (filas as { id: string; cantidad?: number }[]) ?? [];
  const totales = Number(oferta.plazas_totales ?? 0);

  if (oferta.tipo === "sobre") {
    return {};
  }

  if (oferta.tipo === "bulto") {
    const primera = lista[0];
    if (primera && primera.id !== reservaId) {
      return { error: "Ese bulto ya no estaba libre." };
    }
    return {};
  }

  let acumulado = 0;
  for (const fila of lista) {
    const plazas = Math.max(1, Number(fila.cantidad) || 1);
    if (fila.id === reservaId) {
      if (acumulado + plazas > totales) {
        return { error: "Ya no hay plazas disponibles en esta oferta." };
      }
      return {};
    }
    acumulado += plazas;
  }

  return {};
}

async function plazaVaConBultoDelMismoPago(
  admin: AdminClient,
  r: Reserva
): Promise<boolean> {
  if (!r.ruta_conductor_id) return false;
  const { data } = await admin
    .from("reservas")
    .select("id, tipo, cliente_id, ruta_conductor_id, created_at")
    .eq("ruta_conductor_id", r.ruta_conductor_id)
    .eq("cliente_id", r.cliente_id)
    .eq("tipo", "ruta_directa")
    .neq("id", r.id);
  return ((data as Reserva[]) ?? []).some((bulto) =>
    mismoCobroViaje(bulto, r)
  );
}

async function avisarReservaCapacidad(
  admin: AdminClient,
  r: Reserva,
  opts?: { omitirAvisos?: boolean }
): Promise<{ error?: string }> {
  if (r.oferta_capacidad_id) {
    const ocupacion = await estaReservaSobrevende(
      admin,
      r.oferta_capacidad_id,
      r.id
    );
    if (ocupacion.error) {
      console.error("[sobreventa]", ocupacion.error, r.id);
      try {
        await reembolsarReserva(
          admin,
          r.id,
          "Ya no había plazas libres. Reembolso automático."
        );
      } catch (err) {
        console.error("[sobreventa] reembolso falló", r.id, err);
        return { error: "Sobreventa y el reembolso falló. Revisar a mano." };
      }
      await crearNotificacion(admin, {
        user_id: r.cliente_id,
        tipo: "reserva_cancelada",
        titulo: "Plaza ya ocupada — dinero devuelto",
        mensaje:
          "Alguien reservó esas plazas un momento antes. Te hemos reembolsado el pago entero.",
        enlace: `/reservas/${r.id}`,
      });
      if (r.ruta_conductor_id) {
        await sincronizarOcupacionRuta(admin, r.ruta_conductor_id);
      }
      // Ya reembolsado: no devolver error (el webhook de Stripe haría 500 y reintentaría).
      return {};
    }
  }

  const confirmada = r.estado === "confirmada";
  const yaAvisadoConElBulto =
    opts?.omitirAvisos || (await plazaVaConBultoDelMismoPago(admin, r));
  if (yaAvisadoConElBulto) return {};

  if (confirmada) {
    const a = await crearNotificacion(admin, {
      user_id: r.transportista_id,
      tipo: "reserva_confirmada",
      titulo: "Han reservado una plaza en tu viaje",
      mensaje: "Alguien ha reservado una plaza o hueco más en tu viaje.",
      enlace: `/reservas/${r.id}`,
    });
    if (a.error) return a;
    const b = await crearNotificacion(admin, {
      user_id: r.cliente_id,
      tipo: "reserva_confirmada",
      titulo: "Reserva confirmada",
      mensaje: "Tu reserva extra está confirmada. Coordina por el chat.",
      enlace: `/reservas/${r.id}`,
    });
    if (b.error) return b;
  } else {
    const a = await crearNotificacion(admin, {
      user_id: r.transportista_id,
      tipo: "reserva_pendiente_aprobacion",
      titulo: "Han pedido una plaza en tu viaje",
      mensaje: mensajeAvisoConductorPendiente(false),
      enlace: `/reservas/${r.id}`,
    });
    if (a.error) return a;
    const b = await crearNotificacion(admin, {
      user_id: r.cliente_id,
      tipo: "nueva_reserva",
      titulo: "Reserva enviada",
      mensaje: "Pago recibido. Esperando confirmación del conductor.",
      enlace: `/reservas/${r.id}`,
    });
    if (b.error) return b;
  }

  return {};
}

async function avisarReservaRuta(
  admin: AdminClient,
  r: Reserva
): Promise<{ error?: string }> {
  // Sobreventa bulto principal: otra ruta_directa activa llegó antes.
  if (r.ruta_conductor_id && r.tipo === "ruta_directa") {
    const { data: otras } = await admin
      .from("reservas")
      .select("id, created_at")
      .eq("ruta_conductor_id", r.ruta_conductor_id)
      .eq("tipo", "ruta_directa")
      .in("estado", ESTADOS_RESERVA_OCUPAN)
      .order("created_at", { ascending: true })
      .order("id", { ascending: true });
    const primera = ((otras as { id: string }[]) ?? [])[0];
    if (primera && primera.id !== r.id) {
      console.error("[sobreventa-bulto]", r.id, "gana", primera.id);
      try {
        await reembolsarReserva(
          admin,
          r.id,
          "Ese bulto ya no estaba libre. Reembolso automático."
        );
      } catch (err) {
        console.error("[sobreventa-bulto] reembolso falló", r.id, err);
        return { error: "Sobreventa de bulto y el reembolso falló. Revisar a mano." };
      }
      await crearNotificacion(admin, {
        user_id: r.cliente_id,
        tipo: "reserva_cancelada",
        titulo: "Bulto ya ocupado — dinero devuelto",
        mensaje:
          "Alguien reservó ese bulto un momento antes. Te hemos reembolsado el pago.",
        enlace: `/reservas/${r.id}`,
      });
      await sincronizarOcupacionRuta(admin, r.ruta_conductor_id);
      // Ya reembolsado: no fallar el webhook.
      return {};
    }
  }

  let hermanasRebajaPendiente = 0;
  if (r.pide_rebaja && r.es_tramo && r.ruta_conductor_id) {
    const { data: hermanas } = await admin
      .from("reservas")
      .select("id, estado, es_tramo, pide_rebaja, rebaja_en, rebaja_rechazada_en")
      .eq("ruta_conductor_id", r.ruta_conductor_id)
      .eq("cliente_id", r.cliente_id)
      .neq("id", r.id)
      .neq("estado", "cancelado");
    hermanasRebajaPendiente = (
      (hermanas as Pick<
        Reserva,
        | "estado"
        | "es_tramo"
        | "pide_rebaja"
        | "rebaja_en"
        | "rebaja_rechazada_en"
      >[]) ?? []
    ).filter(
      (h) =>
        h.estado !== "pendiente_pago" &&
        h.es_tramo &&
        h.pide_rebaja &&
        !h.rebaja_en &&
        !h.rebaja_rechazada_en
    ).length;
  }
  const plazasRebaja = hermanasRebajaPendiente + (r.pide_rebaja ? 1 : 0);
  const ampliaRebajaTramo = hermanasRebajaPendiente > 0 && Boolean(r.pide_rebaja);

  if (r.estado === "confirmada") {
    if (r.ruta_conductor_id) {
      await sincronizarOcupacionRuta(admin, r.ruta_conductor_id);
    }
    const a = await crearNotificacion(admin, {
      user_id: r.transportista_id,
      tipo: "reserva_confirmada",
      titulo: ampliaRebajaTramo
        ? `Solicitud de rebaja ampliada (${plazasRebaja} plazas)`
        : Boolean(r.pide_rebaja) && Boolean(r.es_tramo)
          ? "Hay una solicitud de rebaja (tramo)"
          : "Nueva reserva confirmada",
      mensaje: ampliaRebajaTramo
        ? `Quien reservó ha añadido otra plaza. La solicitud de rebaja del tramo incluye ahora ${plazasRebaja} plazas. Solo usan una parte del recorrido, no de punta a punta.`
        : mensajeAvisoConductorConfirmada(
            Boolean(r.pide_rebaja),
            Boolean(r.es_tramo)
          ),
      enlace: `/reservas/${r.id}/chat`,
    });
    if (a.error) return a;
    const b = await crearNotificacion(admin, {
      user_id: r.cliente_id,
      tipo: "reserva_confirmada",
      titulo: "Reserva confirmada",
      mensaje: "Tu reserva está confirmada. Coordina por el chat interno.",
      enlace: `/reservas/${r.id}/chat`,
    });
    if (b.error) return b;
  } else {
    const a = await crearNotificacion(admin, {
      user_id: r.transportista_id,
      tipo: "reserva_pendiente_aprobacion",
      titulo: ampliaRebajaTramo
        ? `Solicitud de rebaja ampliada (${plazasRebaja} plazas)`
        : Boolean(r.pide_rebaja) && Boolean(r.es_tramo)
          ? "Hay una solicitud de rebaja (tramo)"
          : Boolean(r.pide_rebaja)
            ? "Hay una solicitud de rebaja"
            : "Nueva solicitud de reserva",
      mensaje: ampliaRebajaTramo
        ? `Quien reservó ha añadido otra plaza. La solicitud de rebaja del tramo incluye ahora ${plazasRebaja} plazas. Solo usan una parte del recorrido, no de punta a punta.`
        : mensajeAvisoConductorPendiente(
            Boolean(r.pide_rebaja),
            Boolean(r.es_tramo)
          ),
      enlace: `/reservas/${r.id}`,
    });
    if (a.error) return a;
    const b = await crearNotificacion(admin, {
      user_id: r.cliente_id,
      tipo: "nueva_reserva",
      titulo: "Reserva enviada",
      mensaje: "Pago recibido. Esperando confirmación del conductor.",
      enlace: `/reservas/${r.id}`,
    });
    if (b.error) return b;
  }

  return {};
}

/** Centimos a devolver de UNA reserva sin vaciar hermanas del mismo cobro. */
async function centimosReembolsoUnaReserva(
  paymentIntentId: string,
  precioTotalEur: number,
  esUltimaDelGrupo: boolean
): Promise<number> {
  const stripe = getStripeServer();
  const pi = await stripe.paymentIntents.retrieve(paymentIntentId);
  const cobrado = pi.amount_received > 0 ? pi.amount_received : pi.amount;
  const refunds = await stripe.refunds.list({
    payment_intent: paymentIntentId,
    limit: 100,
  });
  const yaDevuelto = refunds.data
    .filter((r) => r.status !== "canceled" && r.status !== "failed")
    .reduce((sum, r) => sum + r.amount, 0);
  const queda = Math.max(0, cobrado - yaDevuelto);
  if (queda < 1) return 0;
  if (esUltimaDelGrupo) return queda;
  const deEsta = eurosToCents(precioTotalEur);
  return Math.min(Math.max(0, deEsta), queda);
}

export async function reembolsarReserva(
  admin: AdminClient,
  reservaId: string,
  motivo: string
) {
  const { data: reservaAntes } = await admin
    .from("reservas")
    .select("tipo, oferta_capacidad_id, cantidad, estado, precio_total")
    .eq("id", reservaId)
    .single();

  // Varias filas cobro_viaje: maybeSingle fallaba y se cancelaba SIN devolver.
  const { data: txs } = await admin
    .from("transacciones")
    .select("id, stripe_payment_intent_id, estado_escrow")
    .eq("reserva_id", reservaId)
    .eq("tipo", "cobro_viaje")
    .order("created_at", { ascending: false })
    .limit(5);
  const tx =
    (txs ?? []).find((fila) => fila.estado_escrow === "retenido") ??
    (txs ?? [])[0] ??
    null;

  if (tx?.stripe_payment_intent_id && tx.estado_escrow === "retenido") {
    // Primero Stripe y luego marcar: si el proceso se corta en medio, el cobro
    // sigue «retenido» y el siguiente intento lo termina (Stripe ya no devuelve dos veces).
    const { reembolsarPaymentIntent, reembolsoYaHecho } = await import(
      "@/lib/stripe/refund"
    );
    try {
      // Plaza+bulto suelen compartir un solo cobro: solo devolver ESTA parte.
      const { data: hermanasTx } = await admin
        .from("transacciones")
        .select("reserva_id, estado_escrow")
        .eq("stripe_payment_intent_id", tx.stripe_payment_intent_id)
        .eq("tipo", "cobro_viaje");
      // No solo «retenido»: si la hermana ya está liberada, no devolver su parte.
      const otrasPendientes = (hermanasTx ?? []).filter(
        (h) =>
          h.reserva_id &&
          h.reserva_id !== reservaId &&
          h.estado_escrow !== "reembolsado"
      );
      const amountCents = await centimosReembolsoUnaReserva(
        tx.stripe_payment_intent_id,
        Number(reservaAntes?.precio_total ?? 0),
        otrasPendientes.length === 0
      );
      if (amountCents >= 1) {
        await reembolsarPaymentIntent(tx.stripe_payment_intent_id, {
          amountCents,
          idempotencyKey: `reembolso-${reservaId}-${amountCents}`,
        });
      }
    } catch (err) {
      if (!reembolsoYaHecho(err)) throw err;
    }

    // Solo este payment_intent (no marcar otros cobros de la misma reserva).
    await admin
      .from("transacciones")
      .update({ estado_escrow: "reembolsado" })
      .eq("reserva_id", reservaId)
      .eq("tipo", "cobro_viaje")
      .eq("stripe_payment_intent_id", tx.stripe_payment_intent_id)
      .eq("estado_escrow", "retenido");
  }

  const { data: cancelada } = await admin
    .from("reservas")
    .update({
      estado: "cancelado",
      cancelada_en: new Date().toISOString(),
      motivo_cancelacion: motivo,
      ...(reservaAntes?.precio_total != null
        ? { reembolso_eur: Number(reservaAntes.precio_total) }
        : {}),
    })
    .eq("id", reservaId)
    .neq("estado", "cancelado")
    .select("id")
    .maybeSingle();

  const estadosConPlazasOcupadas = [
    "pendiente_aprobacion",
    "confirmada",
    "en_transito",
    "entregado",
    "disputa",
  ];

  if (
    cancelada &&
    reservaAntes?.tipo === "capacidad_extra" &&
    reservaAntes.oferta_capacidad_id &&
    estadosConPlazasOcupadas.includes(reservaAntes.estado)
  ) {
    const { data: oferta } = await admin
      .from("ofertas_capacidad")
      .select("plazas_ocupadas, plazas_totales")
      .eq("id", reservaAntes.oferta_capacidad_id)
      .single();

    if (oferta) {
      const cantidad = reservaAntes.cantidad ?? 1;
      const nuevasOcupadas = Math.max(0, oferta.plazas_ocupadas - cantidad);
      await admin
        .from("ofertas_capacidad")
        .update({
          plazas_ocupadas: nuevasOcupadas,
          estado:
            nuevasOcupadas < oferta.plazas_totales ? "disponible" : "agotado",
        })
        .eq("id", reservaAntes.oferta_capacidad_id);
    }
  }

  if (cancelada) {
    try {
      const { devolverDescuentoBonoSiViajeCancelado } = await import(
        "@/lib/bono-descuento"
      );
      await devolverDescuentoBonoSiViajeCancelado([reservaId]);
    } catch (err) {
      console.error("[bono] devolver descuento tras cancelar", err);
    }
    const { data: fila } = await admin
      .from("reservas")
      .select("ruta_conductor_id, anuncio_bulto_id")
      .eq("id", reservaId)
      .maybeSingle();
    if (fila?.ruta_conductor_id) {
      const { sincronizarOcupacionRuta } = await import(
        "@/lib/capacidad/ocupacion"
      );
      await sincronizarOcupacionRuta(admin, fila.ruta_conductor_id);
      const { data: otrasRuta } = await admin
        .from("reservas")
        .select("id")
        .eq("ruta_conductor_id", fila.ruta_conductor_id)
        .in("estado", [
          "pendiente_pago",
          "pendiente_aprobacion",
          "confirmada",
          "pagado_escrow",
          "en_transito",
          "entregado",
          "disputa",
        ])
        .limit(1);
      const { rutaSoloTieneReservasDeSobre } = await import(
        "@/lib/capacidad/guardar-sobre"
      );
      const soloSobre = await rutaSoloTieneReservasDeSobre(
        admin,
        fila.ruta_conductor_id
      );
      if ((otrasRuta ?? []).length === 0 || soloSobre) {
        await admin
          .from("rutas_conductores")
          .update({ estado: "activa" })
          .eq("id", fila.ruta_conductor_id)
          .eq("estado", "reservada");
      }
    }
    if (fila?.anuncio_bulto_id) {
      const { data: otrasBulto } = await admin
        .from("reservas")
        .select("id")
        .eq("anuncio_bulto_id", fila.anuncio_bulto_id)
        .in("estado", [
          "pendiente_pago",
          "pendiente_aprobacion",
          "confirmada",
          "pagado_escrow",
          "en_transito",
          "entregado",
          "disputa",
        ])
        .limit(1);
      if ((otrasBulto ?? []).length === 0) {
        await admin
          .from("anuncios_bultos")
          .update({ estado: "activo" })
          .eq("id", fila.anuncio_bulto_id)
          .eq("estado", "reservado");
      }
    }
    const { cerrarChatsReservas } = await import("@/lib/reservas/chat");
    await cerrarChatsReservas(admin, [reservaId]);
  }
}

/** true = liberado (o ya estaba); false = falló la transferencia y sigue retenido. */
export async function liberarPagoConductor(
  admin: AdminClient,
  reserva: Reserva
): Promise<boolean> {
  const { data: txsLib } = await admin
    .from("transacciones")
    .select("id, estado_escrow, stripe_payment_intent_id, metadata")
    .eq("reserva_id", reserva.id)
    .eq("tipo", "cobro_viaje")
    .order("created_at", { ascending: false })
    .limit(5);
  const tx =
    (txsLib ?? []).find((fila) => fila.estado_escrow === "retenido") ?? null;

  if (!tx || tx.estado_escrow !== "retenido") return true;

  const { data: perfil } = await admin
    .from("profiles")
    .select(
      "saldo_acumulado, stripe_connect_account_id, stripe_connect_payouts_enabled"
    )
    .eq("id", reserva.transportista_id)
    .single();

  const saldoActual = Number(perfil?.saldo_acumulado ?? 0);
  const neto = Number(reserva.precio_neto);
  // Paso 2: si hay deuda (saldo negativo por comisión Stripe de un rechazo),
  // se descuenta de este viaje antes de pagar al conductor.
  const deudaEur = Math.max(0, Math.round(-saldoActual * 100) / 100);
  const descuentoDeudaEur = Math.min(
    deudaEur,
    Math.max(0, Math.round(neto * 100) / 100)
  );
  const aPagarEur =
    Math.round((Math.max(0, neto) - descuentoDeudaEur) * 100) / 100;
  let mensajePago =
    descuentoDeudaEur > 0
      ? `Se ha acreditado ${aPagarEur.toFixed(2)} € en tu saldo (se descontaron ${descuentoDeudaEur.toFixed(2)} € de deuda de comisión del banco).`
      : `Se ha acreditado ${neto.toFixed(2)} € en tu saldo.`;
  let transferId: string | null = null;

  const metaPrev =
    tx.metadata && typeof tx.metadata === "object" && !Array.isArray(tx.metadata)
      ? (tx.metadata as Record<string, unknown>)
      : {};

  const quiereTransfer =
    Boolean(perfil?.stripe_connect_account_id) &&
    Boolean(perfil?.stripe_connect_payouts_enabled) &&
    Boolean(tx.stripe_payment_intent_id) &&
    aPagarEur >= 0.01;

  if (quiereTransfer) {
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
        const transfer = await transferirAlConductor({
          amountEur: aPagarEur,
          destinationAccountId: perfil!.stripe_connect_account_id!,
          paymentIntentId: tx.stripe_payment_intent_id!,
          reservaId: reserva.id,
          idempotencyKey: `liberar-${reserva.id}-v2`,
        });
        transferId = transfer.id;
        mensajePago =
          descuentoDeudaEur > 0
            ? `Se han transferido ${aPagarEur.toFixed(2)} € a tu cuenta (se descontaron ${descuentoDeudaEur.toFixed(2)} € de deuda de comisión del banco).`
            : `Se han transferido ${aPagarEur.toFixed(2)} € a tu cuenta bancaria.`;
      }
    } catch (err) {
      console.error("[liberarPagoConductor] transfer", err);
      // Banco listo pero el envío falló: dejar retenido para que el cron reintente.
      // No marcar liberado ni sumar saldo (si no, el dinero se queda pillado).
      await admin
        .from("transacciones")
        .update({
          metadata: {
            ...metaPrev,
            transfer_fallido_en: new Date().toISOString(),
            transfer_fallido_msg:
              err instanceof Error ? err.message.slice(0, 200) : "error",
          },
        })
        .eq("id", tx.id)
        .eq("estado_escrow", "retenido");
      return false;
    }
  }

  const { data: cogido } = await admin
    .from("transacciones")
    .update({
      estado_escrow: "liberado",
      ...(transferId ? { stripe_transfer_id: transferId } : {}),
      metadata: {
        ...metaPrev,
        descuento_deuda_comision_stripe_eur: descuentoDeudaEur,
        neto_viaje_eur: neto,
        pagado_conductor_eur: transferId ? aPagarEur : neto,
        transfer_fallido_en: null,
      },
    })
    .eq("id", tx.id)
    .eq("estado_escrow", "retenido")
    .select("id")
    .maybeSingle();

  if (!cogido) return false;

  const { sumarSaldoAcumulado } = await import("@/lib/cuenta/sumar-saldo");
  if (transferId) {
    // Transferencia hecha: solo se salda la parte de deuda descontada.
    if (descuentoDeudaEur !== 0) {
      await sumarSaldoAcumulado(
        admin,
        reserva.transportista_id,
        descuentoDeudaEur
      );
    }
  } else {
    // Sin Connect (o banco aún no listo en Stripe): el neto entra en saldo.
    await sumarSaldoAcumulado(admin, reserva.transportista_id, neto);
  }

  const ahora = new Date();
  const plazoResena = plazoResenaDesde(ahora);

  const { data: liberada, error: errLib } = await admin
    .from("reservas")
    .update({
      estado: "liberado",
      fecha_liberacion_escrow: ahora.toISOString(),
      plazo_resena_hasta: plazoResena.toISOString(),
    })
    .eq("id", reserva.id)
    .select("id")
    .maybeSingle();
  if (errLib || !liberada) {
    console.error("[liberar] reserva no pasó a liberado", reserva.id, errLib);
  }

  if (reserva.ruta_conductor_id && reserva.tipo === "ruta_directa") {
    await admin
      .from("rutas_conductores")
      .update({ estado: "completada" })
      .eq("id", reserva.ruta_conductor_id);
  }

  if (reserva.anuncio_bulto_id) {
    await admin
      .from("anuncios_bultos")
      .update({ estado: "completado" })
      .eq("id", reserva.anuncio_bulto_id);
  }

  const faltaBancoParaCobrar =
    !Boolean(perfil?.stripe_connect_account_id) ||
    !Boolean(perfil?.stripe_connect_payouts_enabled);

  if (faltaBancoParaCobrar) {
    const {
      TITULO_BANCO_PARA_COBRAR,
      MENSAJE_BANCO_PARA_COBRAR_TRAS_VIAJE,
    } = await import("@/lib/stripe/conductor-cobro-mensajes");
    await crearNotificacion(admin, {
      user_id: reserva.transportista_id,
      tipo: "reserva_actualizada",
      titulo: TITULO_BANCO_PARA_COBRAR,
      mensaje: MENSAJE_BANCO_PARA_COBRAR_TRAS_VIAJE,
      enlace: `/cuenta`,
    });
    enSegundoPlano("correo-banco-cobrar", async () => {
      const { emailYNombreUsuario } = await import(
        "@/lib/email/resolver-destinatario"
      );
      const { sendDatosBancariosCobrarEmail } = await import(
        "@/lib/email/datos-bancarios-cobrar"
      );
      const { getAppOrigin } = await import("@/lib/push/origin");
      const dest = await emailYNombreUsuario(admin, reserva.transportista_id);
      if (!dest) return;
      await sendDatosBancariosCobrarEmail({
        to: dest.email,
        displayName: dest.displayName,
        cuentaUrl: `${getAppOrigin()}/cuenta`,
      });
    });
  } else {
    await crearNotificacion(admin, {
      user_id: reserva.transportista_id,
      tipo: "reserva_actualizada",
      titulo: "Pago liberado",
      mensaje: mensajePago,
      enlace: `/cuenta/viajes`,
    });
  }

  const msgResena = `Tienes ${REVIEW_WINDOW_DAYS} días para valorar el viaje.`;
  for (const uid of [reserva.cliente_id, reserva.transportista_id]) {
    await crearNotificacion(admin, {
      user_id: uid,
      tipo: "resena_pendiente",
      titulo: "Valora el viaje",
      mensaje: msgResena,
      enlace: `/reservas/${reserva.id}`,
    });
  }
  try {
    const { acreditarSaldosBonosSiActivo } = await import(
      "@/lib/bono-acreditar-saldos"
    );
    await acreditarSaldosBonosSiActivo();
    const { pagarBonoConductorSiToca } = await import("@/lib/bono-pago-conductor");
    await pagarBonoConductorSiToca(
      admin,
      reserva.transportista_id,
      reserva.id
    );
  } catch (err) {
    console.error("[bono] pago conductor tras liberar", err);
  }
  return true;
}
