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
import { MOTIVO_PAGO_NO_COMPLETADO_PREFIJO } from "@/lib/reservas/labels";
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
      "id, cliente_id, transportista_id, ruta_conductor_id, anuncio_bulto_id, oferta_precio_id, created_at, precio_total"
    )
    .eq("estado", "pendiente_pago")
    .lt("created_at", limite);

  const filas = (data as (Pick<
    Reserva,
    | "id"
    | "cliente_id"
    | "transportista_id"
    | "ruta_conductor_id"
    | "anuncio_bulto_id"
    | "oferta_precio_id"
    | "created_at"
    | "precio_total"
  >)[] | null) ?? [];
  if (filas.length === 0) return 0;

  const vistas = new Set<string>();
  let caducadas = 0;

  for (const r of filas) {
    if (vistas.has(r.id)) continue;
    try {
      // Hermanas del mismo viaje: solo caducan las viejas (no una ampliación fresca).
      type FilaCaducar = {
        id: string;
        created_at: string;
        precio_total?: number;
        anuncio_bulto_id?: string | null;
        oferta_precio_id?: string | null;
      };
      let grupo: FilaCaducar[] = [
        {
          id: r.id,
          created_at: r.created_at,
          precio_total: r.precio_total,
          anuncio_bulto_id: r.anuncio_bulto_id,
          oferta_precio_id: r.oferta_precio_id,
        },
      ];
      if (r.ruta_conductor_id) {
        const { data: hermanas } = await admin
          .from("reservas")
          .select("id, created_at, precio_total, anuncio_bulto_id, oferta_precio_id")
          .eq("estado", "pendiente_pago")
          .eq("cliente_id", r.cliente_id)
          .eq("ruta_conductor_id", r.ruta_conductor_id);
        grupo = (hermanas as FilaCaducar[] | null) ?? grupo;
      }
      const viejas = grupo.filter((h) => h.created_at < limite);
      if (viejas.length === 0) continue;
      const idsViejas = viejas.map((h) => h.id);
      for (const id of idsViejas) vistas.add(id);

      // Si Stripe ya cobró (webhook falló), confirmar en vez de anular.
      let hayCobroSinConfirmar = false;
      try {
        const { getStripeServer, isStripeConfigured } = await import(
          "@/lib/stripe/server"
        );
        const { cobroExactamenteDeEstasReservas } = await import(
          "@/lib/stripe/cobro-reserva"
        );
        if (isStripeConfigured()) {
          const stripe = getStripeServer();
          const idsGrupo = grupo.map((h) => h.id);
          const importeGrupo = Math.round(
            grupo.reduce((s, h) => s + Number(h.precio_total ?? 0), 0) * 100
          );
          const importeViejas = Math.round(
            viejas.reduce((s, h) => s + Number(h.precio_total ?? 0), 0) * 100
          );

          const candidatos: { id: string; amount: number; metadata: Record<string, string> | null }[] =
            [];
          // Búsqueda por metadata (más fiable que listar 40 al azar).
          for (const id of idsViejas.slice(0, 5)) {
            try {
              const busqueda = await stripe.paymentIntents.search({
                query: `status:'succeeded' AND metadata['reserva_id']:'${id}'`,
                limit: 5,
              });
              for (const pi of busqueda.data) {
                if (pi.currency !== "eur") continue;
                candidatos.push({
                  id: pi.id,
                  amount: pi.amount_received > 0 ? pi.amount_received : pi.amount,
                  metadata: pi.metadata as Record<string, string> | null,
                });
              }
            } catch {
              // Search no disponible: caemos al listado.
            }
          }
          if (candidatos.length === 0) {
            const desde = Math.floor(
              (Date.now() - 3 * 24 * 60 * 60 * 1000) / 1000
            );
            const lista = await stripe.paymentIntents.list({
              limit: 100,
              created: { gte: desde },
            });
            for (const pi of lista.data) {
              if (pi.status !== "succeeded" || pi.currency !== "eur") continue;
              candidatos.push({
                id: pi.id,
                amount: pi.amount_received > 0 ? pi.amount_received : pi.amount,
                metadata: pi.metadata as Record<string, string> | null,
              });
            }
          }

          const cobroGrupo = candidatos.find(
            (pi) =>
              cobroExactamenteDeEstasReservas(
                { status: "succeeded", metadata: pi.metadata },
                idsGrupo
              ) && Math.abs(pi.amount - importeGrupo) <= 2
          );
          const cobroViejas = candidatos.find(
            (pi) =>
              cobroExactamenteDeEstasReservas(
                { status: "succeeded", metadata: pi.metadata },
                idsViejas
              ) && Math.abs(pi.amount - importeViejas) <= 2
          );
          const cobrado = cobroGrupo ?? cobroViejas;
          if (cobrado) {
            const idsConfirmar = cobroGrupo ? idsGrupo : idsViejas;
            const { confirmarPagoReservas } = await import(
              "@/lib/reservas/payment"
            );
            const conf = await confirmarPagoReservas(
              admin,
              cobrado.id,
              idsConfirmar,
              { omitirImporte: false }
            );
            if (!conf.error) continue;
            // Hay cobro real pero no se pudo apuntar: no anular (se reintenta).
            hayCobroSinConfirmar = true;
            console.error(
              "[cron] cobro encontrado pero confirmar falló",
              cobrado.id,
              conf.error
            );
          } else {
            // ¿Hay algún cobro succeeded que mencione estas reservas (importe distinto)?
            const sospechoso = candidatos.find((pi) => {
              const listed = (
                pi.metadata?.reserva_ids ||
                pi.metadata?.reserva_id ||
                ""
              )
                .split(",")
                .map((x) => x.trim())
                .filter(Boolean);
              return idsViejas.some((id) => listed.includes(id));
            });
            if (sospechoso) {
              hayCobroSinConfirmar = true;
              console.error(
                "[cron] cobro sospechoso sin match exacto; no caduco",
                sospechoso.id,
                idsViejas
              );
            }
          }
        }
      } catch (err) {
        console.error("[cron] recuperar pago antes de caducar", r.id, err);
        // Ante duda de Stripe, no anular: evita quedarse el dinero.
        hayCobroSinConfirmar = true;
      }

      if (hayCobroSinConfirmar) continue;

      const { data: anuladas } = await admin
        .from("reservas")
        .update({
          estado: "cancelado",
          motivo_cancelacion: `${MOTIVO_PAGO_NO_COMPLETADO_PREFIJO} (unos ${PENDIENTE_PAGO_MINUTOS} minutos). La plaza o el bulto vuelven a estar libres.`,
        })
        .in("id", idsViejas)
        .eq("estado", "pendiente_pago")
        .select("id");

      // Carrera con el webhook: si ya no estaba pendiente, no avisar ni liberar.
      if (!anuladas || anuladas.length === 0) continue;

      const { liberarDescuentoPrimerViajeSiNoPago } = await import(
        "@/lib/descuentos/aplicar-primer-viaje"
      );
      await liberarDescuentoPrimerViajeSiNoPago(r.cliente_id, idsViejas);
      const { devolverDescuentoBonoSiNoPago } = await import(
        "@/lib/bono-descuento"
      );
      await devolverDescuentoBonoSiNoPago(r.cliente_id, idsViejas);

      for (const v of viejas) {
        if (v.anuncio_bulto_id) {
          const { data: otras } = await admin
            .from("reservas")
            .select("id")
            .eq("anuncio_bulto_id", v.anuncio_bulto_id)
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
              .eq("id", v.anuncio_bulto_id)
              .eq("estado", "reservado");
            if (v.oferta_precio_id) {
              await admin
                .from("ofertas_precio")
                .update({ estado: "pendiente" })
                .eq("id", v.oferta_precio_id)
                .eq("estado", "aceptada");
            }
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
        mensaje: `No se cobró nada. Pasó el tiempo de pago (unos ${PENDIENTE_PAGO_MINUTOS} minutos) y la reserva se anuló. Puedes volver a reservar si sigue libre.`,
        enlace: `/reservas/${r.id}`,
      });

      caducadas += idsViejas.length;
    } catch (err) {
      console.error("[cron] caducar pendiente_pago", r.id, err);
    }
  }

  return caducadas;
}

export async function procesarCronsReservas(admin: AdminClient) {
  try {
    const { acreditarSaldosBonosSiActivo } = await import(
      "@/lib/bono-acreditar-saldos"
    );
    await acreditarSaldosBonosSiActivo();
  } catch (err) {
    console.error("[cron] saldos bono", err);
  }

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

  try {
    const { cerrarRutasActivasPasadas } = await import(
      "@/lib/rutas/cerrar-activas-pasadas"
    );
    await cerrarRutasActivasPasadas(admin);
  } catch (err) {
    console.error("[cron] cerrar activas pasadas", err);
  }

  // Reembolso pillado: reserva(s) cancelada(s) pero el cobro sigue «retenido».
  // Solo si TODAS las reservas de ese PaymentIntent están canceladas; si no, no tocar.
  try {
    // Solo cobros de reservas ya canceladas: los viajes en curso no tapan a los pillados.
    const { data: txsPilladas } = await admin
      .from("transacciones")
      .select("reserva_id, stripe_payment_intent_id, reservas!inner(estado)")
      .eq("tipo", "cobro_viaje")
      .eq("estado_escrow", "retenido")
      .eq("reservas.estado", "cancelado")
      .not("stripe_payment_intent_id", "is", null)
      .order("created_at", { ascending: true })
      .limit(100);
    const vistos = new Set<string>();
    for (const tx of txsPilladas ?? []) {
      const pi = String(tx.stripe_payment_intent_id ?? "").trim();
      if (!pi || vistos.has(pi)) continue;
      vistos.add(pi);
      try {
        const { data: txsMismo } = await admin
          .from("transacciones")
          .select("reserva_id")
          .eq("tipo", "cobro_viaje")
          .eq("stripe_payment_intent_id", pi);
        const ids = [
          ...new Set(
            (txsMismo ?? [])
              .map((t) => String(t.reserva_id ?? "").trim())
              .filter(Boolean)
          ),
        ];
        if (ids.length === 0) continue;

        const { data: filas } = await admin
          .from("reservas")
          .select("*")
          .in("id", ids);
        const reservas = (filas ?? []) as Reserva[];
        if (reservas.length === 0) continue;
        if (reservas.some((r) => r.estado !== "cancelado")) continue;

        const { getStripeServer } = await import("@/lib/stripe/server");
        const stripe = getStripeServer();
        const intent = await stripe.paymentIntents.retrieve(pi);
        const bruto =
          intent.amount_received > 0 ? intent.amount_received : intent.amount;
        const refunds = await stripe.refunds.list({
          payment_intent: pi,
          limit: 100,
        });
        const yaDevuelto = refunds.data
          .filter((r) => r.status !== "canceled" && r.status !== "failed")
          .reduce((sum, r) => sum + r.amount, 0);
        const queda = Math.max(0, bruto - yaDevuelto);

        if (queda < 1) {
          await admin
            .from("transacciones")
            .update({ estado_escrow: "reembolsado" })
            .eq("stripe_payment_intent_id", pi)
            .eq("tipo", "cobro_viaje")
            .eq("estado_escrow", "retenido");
          continue;
        }

        const { data: txsMeta } = await admin
          .from("transacciones")
          .select("metadata")
          .eq("stripe_payment_intent_id", pi)
          .eq("tipo", "cobro_viaje")
          .limit(5);
        let tipoReintento:
          | "total"
          | "viaje_sin_gastos"
          | "mitad"
          | "viaje_menos_banco" = "total";
        let pagarAlConductor = false;
        for (const fila of txsMeta ?? []) {
          const m =
            fila.metadata &&
            typeof fila.metadata === "object" &&
            !Array.isArray(fila.metadata)
              ? (fila.metadata as Record<string, unknown>)
              : {};
          const t = String(m.cancelacion_tipo ?? "");
          if (
            t === "total" ||
            t === "viaje_sin_gastos" ||
            t === "mitad" ||
            t === "viaje_menos_banco"
          ) {
            tipoReintento = t;
            pagarAlConductor = Boolean(m.pagar_al_conductor);
            break;
          }
        }

        const { aplicarCancelacionPagada } = await import(
          "@/lib/reservas/aplicar-cancelacion"
        );
        await aplicarCancelacionPagada(admin, reservas, {
          motivo:
            reservas[0]?.motivo_cancelacion ||
            "Reembolso pendiente reintentado.",
          tipo: tipoReintento,
          pagarAlConductor,
          reintento: true,
        });
      } catch (err) {
        console.error("[cron] reembolso pillado", pi, err);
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

      const liberado = await liberarPagoConductor(admin, reserva);
      if (liberado) resultados.pagosLiberados++;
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
    const { rutaSoloTieneReservasDeSobre } = await import(
      "@/lib/capacidad/guardar-sobre"
    );
    const soloSobre = await rutaSoloTieneReservasDeSobre(
      db,
      reserva.ruta_conductor_id
    );
    if (!soloSobre) {
      await db
        .from("rutas_conductores")
        .update({ estado: "reservada" })
        .eq("id", reserva.ruta_conductor_id);
    }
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
