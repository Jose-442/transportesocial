import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { formatEur } from "@/lib/pricing";
import { aplicarCancelacionPagada } from "@/lib/reservas/aplicar-cancelacion";
import {
  avisarReservaAceptada,
  persistirAceptacionReserva,
  persistirRechazoReserva,
} from "@/lib/reservas/cron";
import { avisarClienteCancelacionHecha } from "@/lib/email/avisar-cliente-reserva";
import { crearNotificacion } from "@/lib/reservas/notify";
import { enSegundoPlano } from "@/lib/en-segundo-plano";
import type { Reserva } from "@/types/database";

async function filasPendientes(
  supabase: Awaited<ReturnType<typeof createClient>>,
  reserva: Reserva
): Promise<Reserva[]> {
  if (!reserva.ruta_conductor_id) {
    return reserva.estado === "pendiente_aprobacion" ? [reserva] : [];
  }
  const { data } = await supabase
    .from("reservas")
    .select("*")
    .eq("ruta_conductor_id", reserva.ruta_conductor_id)
    .eq("cliente_id", reserva.cliente_id)
    .eq("transportista_id", reserva.transportista_id)
    .eq("estado", "pendiente_aprobacion");
  const filas = (data as Reserva[] | null) ?? [];
  if (filas.length > 0) return filas;
  return reserva.estado === "pendiente_aprobacion" ? [reserva] : [];
}

async function filasCanceladasDelViaje(
  supabase: Awaited<ReturnType<typeof createClient>>,
  reserva: Reserva
): Promise<Reserva[]> {
  if (!reserva.ruta_conductor_id) return [reserva];
  const { data } = await supabase
    .from("reservas")
    .select("*")
    .eq("ruta_conductor_id", reserva.ruta_conductor_id)
    .eq("cliente_id", reserva.cliente_id)
    .eq("transportista_id", reserva.transportista_id)
    .eq("estado", "cancelado");
  const filas = (data as Reserva[] | null) ?? [];
  return filas.length > 0 ? filas : [reserva];
}

async function avisarRechazo(
  supabase: Awaited<ReturnType<typeof createClient>>,
  reserva: Reserva,
  reembolsoEur: number
) {
  try {
    await crearNotificacion(supabase, {
      user_id: reserva.cliente_id,
      tipo: "reserva_rechazada",
      titulo: "Reserva rechazada",
      mensaje: `El conductor ha rechazado tu solicitud. El reembolso del 100 % (${formatEur(reembolsoEur)}) ya está hecho. Lo que tarde tu banco.`,
      enlace: `/reservas/${reserva.id}`,
    });
  } catch (err) {
    console.error("[rechazar] aviso", err);
  }

  const admin = createAdminClient();
  if (!admin) return;
  enSegundoPlano("cancelacion-hecha-email", () =>
    avisarClienteCancelacionHecha(admin, {
      clienteId: reserva.cliente_id,
      reservaId: reserva.id,
      reembolsoEur,
      quienCancelo: "conductor",
    })
  );
}

async function devolverEntero(
  filas: Reserva[],
  motivo: string,
  opts?: { conductorId?: string; reservaIdAviso?: string }
): Promise<{ ok: true; reembolsoEur: number } | { ok: false; error: string }> {
  const admin = createAdminClient();
  if (!admin) {
    return {
      ok: false,
      error: "No se ha podido devolver el dinero. Prueba otra vez.",
    };
  }
  try {
    const dinero = await aplicarCancelacionPagada(admin, filas, {
      motivo,
      tipo: "total",
      pagarAlConductor: false,
    });
    const conductorId = opts?.conductorId ?? filas[0]?.transportista_id;
    const reservaId =
      opts?.reservaIdAviso ??
      filas.find((f) => f.tipo === "ruta_directa")?.id ??
      filas[0]?.id;
    if (conductorId && reservaId) {
      const { cargarComisionStripeAlConductor } = await import(
        "@/lib/reservas/cargo-stripe-conductor"
      );
      await cargarComisionStripeAlConductor(admin, {
        conductorId,
        reservaId,
        motivo: "rechazo",
      }).catch((err) => console.error("[rechazar] cargo-stripe", err));
    }
    return { ok: true, reembolsoEur: dinero.reembolsoEur };
  } catch (err) {
    console.error("[rechazar] reembolso", err);
    return {
      ok: false,
      error:
        "El viaje se ha cancelado, pero no se ha podido devolver el dinero. Prueba otra vez.",
    };
  }
}

export async function ejecutarDecisionConductor(opts: {
  reservaId: string;
  decision: "aceptar" | "rechazar";
  /** No avisa al cliente (p. ej. al aceptar al decidir una rebaja). */
  omitirAvisos?: boolean;
}): Promise<{ ok?: boolean; error?: string }> {
  try {
    const { reservaId, decision, omitirAvisos } = opts;
    if (!reservaId) {
      return { error: "Falta la reserva." };
    }

    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return { error: "Tienes que iniciar sesión otra vez." };
    }

    const { data, error: lecturaError } = await supabase
      .from("reservas")
      .select("*")
      .eq("id", reservaId)
      .maybeSingle();
    if (lecturaError) {
      return {
        error: `No se ha podido leer la reserva: ${lecturaError.message}`,
      };
    }
    if (!data) {
      return { error: "No se ha encontrado la reserva." };
    }
    const reserva = data as Reserva;
    if (reserva.transportista_id !== user.id) {
      return { error: "Solo el conductor puede responder a esta reserva." };
    }

    if (decision === "rechazar") {
      const {
        cancelacionBloqueadaPorRevisionFueraWeb,
        MENSAJE_CANCELACION_BLOQUEADA,
      } = await import("@/lib/reservas/fuera-web-revision");
      if (cancelacionBloqueadaPorRevisionFueraWeb(reserva)) {
        return { error: MENSAJE_CANCELACION_BLOQUEADA };
      }
    }

    const filas = await filasPendientes(supabase, reserva);
    if (filas.length === 0) {
      if (decision === "aceptar" && reserva.estado === "confirmada") {
        return { ok: true };
      }
      // Reintento: reserva ya cancelada pero el dinero podía seguir retenido.
      if (decision === "rechazar" && reserva.estado === "cancelado") {
        const admin = createAdminClient();
        if (!admin) {
          return { error: "No se ha podido comprobar el reembolso. Prueba otra vez." };
        }
        const grupo = await filasCanceladasDelViaje(supabase, reserva);
        const idsGrupo = grupo.map((f) => f.id);
        const { data: txs } = await admin
          .from("transacciones")
          .select("estado_escrow")
          .in("reserva_id", idsGrupo)
          .eq("tipo", "cobro_viaje");
        const sigueRetenido = (txs ?? []).some(
          (tx) => tx.estado_escrow === "retenido"
        );
        if (!sigueRetenido) {
          return { ok: true };
        }
        const dinero = await devolverEntero(
          grupo,
          reserva.motivo_cancelacion || "Rechazada por el conductor.",
          {
            conductorId: reserva.transportista_id,
            reservaIdAviso: reserva.id,
          }
        );
        if (!dinero.ok) return { error: dinero.error };
        await avisarRechazo(supabase, reserva, dinero.reembolsoEur);
        revalidatePath(`/reservas/${reserva.id}`);
        revalidatePath("/cuenta/viajes");
        return { ok: true };
      }
      return { error: "Esta reserva ya no está esperando tu respuesta." };
    }

    const motivo = "Rechazada por el conductor.";
    const principal =
      filas.find((item) => item.tipo === "ruta_directa") ?? reserva;

    if (decision === "aceptar") {
      const ok = await persistirAceptacionReserva(supabase, reserva);
      if (!ok) {
        return { error: "No se ha guardado el cambio. Prueba otra vez." };
      }
      const ids = filas.map((fila) => fila.id);
      const { data: despues } = await supabase
        .from("reservas")
        .select("id, estado")
        .in("id", ids);
      const listas = (despues ?? []) as { id: string; estado: string }[];
      if (listas.some((fila) => fila.estado !== "confirmada")) {
        return {
          error: `No se ha guardado el cambio. Estado ahora: ${listas
            .map((fila) => fila.estado)
            .join(", ")}.`,
        };
      }
      enSegundoPlano("aceptar-aviso", () =>
        avisarReservaAceptada(supabase, principal, {
          omitirAvisos: Boolean(omitirAvisos),
        })
      );
    } else {
      // Primero el dinero. Si Stripe falla a medias, el cron reintenta el reembolso.
      const dinero = await devolverEntero(filas, motivo, {
        conductorId: reserva.transportista_id,
        reservaIdAviso: principal.id,
      });
      if (!dinero.ok) {
        return {
          error:
            dinero.error ||
            "No se ha podido devolver el dinero. Se reintentará solo. Prueba otra vez si sigue pendiente.",
        };
      }
      await persistirRechazoReserva(supabase, reserva, motivo);
      await avisarRechazo(supabase, principal, dinero.reembolsoEur);
    }

    for (const fila of filas) {
      revalidatePath(`/reservas/${fila.id}`);
    }
    revalidatePath("/cuenta/viajes");
    return { ok: true };
  } catch (error) {
    const mensaje =
      error instanceof Error ? error.message : "No se ha podido guardar.";
    console.error("[decidir-conductor]", error);
    return { error: mensaje };
  }
}
