import type { SupabaseClient } from "@supabase/supabase-js";
import {
  CONDUCTOR_APPROVAL_HOURS,
  PENDIENTE_PAGO_MINUTOS,
} from "@/lib/constants";
import { abrirChatReserva } from "@/lib/reservas/chat";
import { liberarPagoConductor, reembolsarReserva } from "@/lib/reservas/payment";
import { crearNotificacion } from "@/lib/reservas/notify";
import {
  momentoAutoEntregado,
  plazoReclamacionDesdeLlegada,
} from "@/lib/reservas/timing";
import { sincronizarOcupacionRuta } from "@/lib/capacidad/ocupacion";
import type { Reserva } from "@/types/database";

type AdminClient = SupabaseClient;

/**
 * Anula reservas en pendiente_pago viejas (no se cobró nada) y libera plaza/bulto.
 */
async function caducarPendientesDePago(admin: AdminClient): Promise<number> {
  const limite = new Date(
    Date.now() - PENDIENTE_PAGO_MINUTOS * 60 * 1000
  ).toISOString();
  const { data } = await admin
    .from("reservas")
    .select(
      "id, cliente_id, transportista_id, ruta_conductor_id, anuncio_bulto_id, oferta_precio_id, created_at"
    )
    .eq("estado", "pendiente_pago")
    .lt("created_at", limite);

  const filas = (data as Pick<
    Reserva,
    | "id"
    | "cliente_id"
    | "transportista_id"
    | "ruta_conductor_id"
    | "anuncio_bulto_id"
    | "oferta_precio_id"
    | "created_at"
  >[] | null) ?? [];
  if (filas.length === 0) return 0;

  const vistas = new Set<string>();
  let caducadas = 0;

  for (const r of filas) {
    if (vistas.has(r.id)) continue;
    try {
      let hermanas: { id: string }[] = [{ id: r.id }];
      if (r.ruta_conductor_id) {
        const { data: grupo } = await admin
          .from("reservas")
          .select("id")
          .eq("estado", "pendiente_pago")
          .eq("cliente_id", r.cliente_id)
          .eq("ruta_conductor_id", r.ruta_conductor_id);
        hermanas = (grupo as { id: string }[] | null) ?? [{ id: r.id }];
      }
      const ids = hermanas.map((h) => h.id);
      for (const id of ids) vistas.add(id);

      // Si Stripe ya cobró (webhook falló), confirmar en vez de anular.
      try {
        const { getStripeServer, isStripeConfigured } = await import(
          "@/lib/stripe/server"
        );
        if (isStripeConfigured()) {
          const stripe = getStripeServer();
          const desde = Math.floor(
            (Date.now() - 2 * 24 * 60 * 60 * 1000) / 1000
          );
          const lista = await stripe.paymentIntents.list({
            limit: 40,
            created: { gte: desde },
          });
          const cubre = (meta: Record<string, string> | null) => {
            const listed = (meta?.reserva_ids || meta?.reserva_id || "")
              .split(",")
              .map((id) => id.trim())
              .filter(Boolean);
            return ids.some(
              (id) => listed.includes(id) || meta?.reserva_id === id
            );
          };
          const cobrado = lista.data.find(
            (pi) =>
              pi.status === "succeeded" &&
              pi.currency === "eur" &&
              cubre(pi.metadata)
          );
          if (cobrado) {
            const { confirmarPagoReservas } = await import(
              "@/lib/reservas/payment"
            );
            const conf = await confirmarPagoReservas(admin, cobrado.id, ids, {
              omitirImporte: true,
            });
            if (!conf.error) continue;
          }
        }
      } catch (err) {
        console.error("[cron] recuperar pago antes de caducar", r.id, err);
      }

      await admin
        .from("reservas")
        .update({
          estado: "cancelado",
          motivo_cancelacion: `No se completó el pago en ${PENDIENTE_PAGO_MINUTOS} minutos. La plaza o el bulto vuelven a estar libres.`,
        })
        .in("id", ids)
        .eq("estado", "pendiente_pago");

      if (r.anuncio_bulto_id) {
        const { data: otras } = await admin
          .from("reservas")
          .select("id")
          .eq("anuncio_bulto_id", r.anuncio_bulto_id)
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
        if ((otras ?? []).length === 0) {
          await admin
            .from("anuncios_bultos")
            .update({ estado: "activo" })
            .eq("id", r.anuncio_bulto_id)
            .eq("estado", "reservado");
          if (r.oferta_precio_id) {
            await admin
              .from("ofertas_precio")
              .update({ estado: "pendiente" })
              .eq("id", r.oferta_precio_id)
              .eq("estado", "aceptada");
          }
        }
      }

      if (r.ruta_conductor_id) {
        await sincronizarOcupacionRuta(admin, r.ruta_conductor_id);
      }

      await crearNotificacion(admin, {
        user_id: r.cliente_id,
        tipo: "reserva_expirada",
        titulo: "Pago no completado",
        mensaje: `No se cobró nada. Pasaron ${PENDIENTE_PAGO_MINUTOS} minutos sin pagar y la reserva se anuló. Puedes volver a reservar si sigue libre.`,
        enlace: `/reservas/${r.id}`,
      });

      caducadas += ids.length;
    } catch (err) {
      console.error("[cron] caducar pendiente_pago", r.id, err);
    }
  }

  return caducadas;
}

export async function procesarCronsReservas(admin: AdminClient) {
  const ahora = new Date().toISOString();
  const resultados = {
    pendientesPagoCaducados: 0,
    aprobacionesExpiradas: 0,
    autoEntregadas: 0,
    pagosLiberados: 0,
  };

  try {
    resultados.pendientesPagoCaducados = await caducarPendientesDePago(admin);
  } catch (err) {
    console.error("[cron] pendientes_pago", err);
  }

  // Reembolso pillado: reserva ya cancelada pero el cobro sigue «retenido».
  try {
    const { data: txsPilladas } = await admin
      .from("transacciones")
      .select("reserva_id, stripe_payment_intent_id")
      .eq("tipo", "cobro_viaje")
      .eq("estado_escrow", "retenido")
      .not("reserva_id", "is", null)
      .limit(40);
    for (const tx of txsPilladas ?? []) {
      const reservaId = String(tx.reserva_id ?? "");
      if (!reservaId) continue;
      try {
        const { data: reserva } = await admin
          .from("reservas")
          .select("*")
          .eq("id", reservaId)
          .maybeSingle();
        if (!reserva || (reserva as Reserva).estado !== "cancelado") continue;
        const { aplicarCancelacionPagada } = await import(
          "@/lib/reservas/aplicar-cancelacion"
        );
        await aplicarCancelacionPagada(admin, [reserva as Reserva], {
          motivo:
            (reserva as Reserva).motivo_cancelacion ||
            "Reembolso pendiente reintentado.",
          tipo: "total",
          pagarAlConductor: false,
        });
      } catch (err) {
        console.error("[cron] reembolso pillado", reservaId, err);
      }
    }
  } catch (err) {
    console.error("[cron] barrido reembolsos", err);
  }

  const { data: expiradas } = await admin
    .from("reservas")
    .select("id, cliente_id, transportista_id, tipo, anuncio_bulto_id")
    .eq("estado", "pendiente_aprobacion")
    .lte("expira_aprobacion_en", ahora);

  for (const r of expiradas ?? []) {
    try {
      const { data: sigue } = await admin
        .from("reservas")
        .select("estado")
        .eq("id", r.id)
        .maybeSingle();
      if (sigue?.estado !== "pendiente_aprobacion") continue;

      await reembolsarReserva(
        admin,
        r.id,
        `Conductor no respondió en el plazo de ${CONDUCTOR_APPROVAL_HOURS} horas.`
      );
      const { cargarComisionStripeAlConductor } = await import(
        "@/lib/reservas/cargo-stripe-conductor"
      );
      await cargarComisionStripeAlConductor(admin, {
        conductorId: r.transportista_id,
        reservaId: r.id,
        motivo: "expiracion",
      }).catch((err) => console.error("[cron] cargo-stripe", err));
      await crearNotificacion(admin, {
        user_id: r.cliente_id,
        tipo: "reserva_expirada",
        titulo: "Reserva expirada",
        mensaje:
          "El conductor no respondió a tiempo. El reembolso del 100 % ya está hecho. Lo que tarde tu banco.",
        enlace: `/reservas/${r.id}`,
      });
      await crearNotificacion(admin, {
        user_id: r.transportista_id,
        tipo: "reserva_expirada",
        titulo: "Solicitud expirada",
        mensaje: "No respondiste a una solicitud de reserva a tiempo.",
        enlace: `/reservas/${r.id}`,
      });
      resultados.aprobacionesExpiradas++;
    } catch (err) {
      console.error("[cron] aprobacion expirada", r.id, err);
    }
  }

  const { data: paraAutoEntregar } = await admin
    .from("reservas")
    .select("*")
    .in("estado", ["confirmada", "en_transito"])
    .is("entregada_en", null);

  for (const raw of paraAutoEntregar ?? []) {
    try {
      const reserva = raw as Reserva;
      const momento = momentoAutoEntregado(reserva.fecha_llegada_prevista);
      if (new Date() < momento) continue;

      const plazo = plazoReclamacionDesdeLlegada(reserva.fecha_llegada_prevista);

      await admin
        .from("reservas")
        .update({
          estado: "entregado",
          entregada_en: ahora,
          entregada_auto: true,
          plazo_reclamacion_hasta: plazo.toISOString(),
        })
        .eq("id", reserva.id);

      resultados.autoEntregadas++;
    } catch (err) {
      console.error("[cron] auto-entregar", (raw as Reserva).id, err);
    }
  }

  const { data: paraLiberar } = await admin
    .from("reservas")
    .select("*")
    .eq("estado", "entregado")
    .lte("plazo_reclamacion_hasta", ahora);

  for (const raw of paraLiberar ?? []) {
    try {
      const reserva = raw as Reserva;

      const { data: disputa } = await admin
        .from("disputas")
        .select("id")
        .eq("reserva_id", reserva.id)
        .eq("estado", "abierta")
        .maybeSingle();

      if (disputa) continue;

      await liberarPagoConductor(admin, reserva);
      resultados.pagosLiberados++;
    } catch (err) {
      console.error("[cron] liberar pago", (raw as Reserva).id, err);
    }
  }

  return resultados;
}

export async function marcarEntregadoManual(
  admin: AdminClient,
  reserva: Reserva
) {
  const plazo = plazoReclamacionDesdeLlegada(reserva.fecha_llegada_prevista);

  await admin
    .from("reservas")
    .update({
      estado: "entregado",
      entregada_en: new Date().toISOString(),
      entregada_auto: false,
      plazo_reclamacion_hasta: plazo.toISOString(),
    })
    .eq("id", reserva.id);
}

async function estadoDeReserva(
  db: AdminClient,
  reservaId: string
): Promise<string | null> {
  const { data } = await db
    .from("reservas")
    .select("estado")
    .eq("id", reservaId)
    .maybeSingle();
  return data?.estado ?? null;
}

function textoRpc(data: unknown): string {
  if (typeof data === "string") return data;
  if (Array.isArray(data) && data[0] && typeof data[0] === "object") {
    return String((data[0] as { estado?: string }).estado ?? "");
  }
  if (data && typeof data === "object" && data !== null && "estado" in data) {
    return String((data as { estado?: string }).estado ?? "");
  }
  return "";
}

/** Un solo camino BD: aceptar_reserva_conductor (SECURITY DEFINER). */
export async function persistirAceptacionReserva(
  db: AdminClient,
  reserva: Pick<Reserva, "id">
): Promise<boolean> {
  if ((await estadoDeReserva(db, reserva.id)) === "confirmada") return true;

  const { data, error } = await db.rpc("aceptar_reserva_conductor", {
    p_id: reserva.id,
  });
  if (error) {
    console.error("[aceptar] rpc", error.message, reserva.id);
  }
  if (textoRpc(data) === "confirmada") return true;
  return (await estadoDeReserva(db, reserva.id)) === "confirmada";
}

/** Un solo camino BD: rechazar_reserva_conductor (SECURITY DEFINER). */
export async function persistirRechazoReserva(
  db: AdminClient,
  reserva: Pick<Reserva, "id">,
  motivo: string
): Promise<boolean> {
  if ((await estadoDeReserva(db, reserva.id)) === "cancelado") return true;

  const { data, error } = await db.rpc("rechazar_reserva_conductor", {
    p_id: reserva.id,
    p_motivo: motivo,
  });
  if (error) {
    console.error("[rechazar] rpc", error.message, reserva.id);
  }
  if (textoRpc(data) === "cancelado") return true;
  return (await estadoDeReserva(db, reserva.id)) === "cancelado";
}

export async function avisarReservaAceptada(
  db: AdminClient,
  reserva: Reserva,
  opts?: { omitirAvisos?: boolean }
) {
  if (reserva.ruta_conductor_id) {
    await db
      .from("rutas_conductores")
      .update({ estado: "reservada" })
      .eq("id", reserva.ruta_conductor_id);
  }

  await abrirChatReserva(db, reserva.id);

  // El aviso viejo de «8 horas…» no debe seguir pidiendo aceptar.
  const enlaceReserva = `/reservas/${reserva.id}`;
  await db
    .from("notificaciones")
    .update({
      titulo: "Reserva aceptada",
      mensaje: "Ya has aceptado esta reserva.",
      tipo: "reserva_confirmada",
    })
    .eq("user_id", reserva.transportista_id)
    .eq("tipo", "reserva_pendiente_aprobacion")
    .in("enlace", [enlaceReserva, `${enlaceReserva}/chat`]);

  if (!opts?.omitirAvisos) {
    await crearNotificacion(db, {
      user_id: reserva.cliente_id,
      tipo: "reserva_confirmada",
      titulo: "Reserva aceptada",
      mensaje:
        "El conductor ha aceptado tu reserva. Usa el chat para coordinaros",
      enlace: `/reservas/${reserva.id}`,
    });
  }
}

export async function aceptarReservaInterno(
  db: AdminClient,
  reserva: Reserva,
  opts?: { omitirAvisos?: boolean }
): Promise<{ error?: string }> {
  const ok = await persistirAceptacionReserva(db, reserva);
  if (!ok) return { error: "No se ha podido aceptar la reserva." };
  await avisarReservaAceptada(db, reserva, opts);
  return {};
}
