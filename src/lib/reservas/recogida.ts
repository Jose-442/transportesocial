"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { ADMIN_EMAILS } from "@/lib/admin";
import { idsUsuariosAdmin } from "@/lib/admin/ids-admin";
import { formatEur } from "@/lib/pricing";
import { HORAS_ANTES_EN_CAMINO } from "@/lib/reservas/timing";
import { enSegundoPlano } from "@/lib/en-segundo-plano";
import { enlaceChatAdmin } from "@/lib/reservas/segunda-cancelacion";
import { aplicarCancelacionPagada } from "@/lib/reservas/aplicar-cancelacion";
import { politicaCancelacionConductor } from "@/lib/reservas/cancelacion";
import { crearNotificacion } from "@/lib/reservas/notify";
import { avisarClienteCancelacionHecha } from "@/lib/email/avisar-cliente-reserva";
import { sendAlertaRecogidaAdminEmail } from "@/lib/email/alerta-recogida-admin";
import {
  isMotivoRechazoRecogida,
  labelMotivoRechazoRecogida,
  motivoCancelacionDesdeRecogida,
  TITULO_ALERTA_RECHAZO_RECOGIDA,
  type MotivoRechazoRecogida,
} from "@/lib/porte-recogida";
import type { Reserva } from "@/types/database";

async function filasConfirmadasMismoViaje(
  supabase: Awaited<ReturnType<typeof createClient>>,
  reserva: Reserva
): Promise<Reserva[]> {
  if (!reserva.ruta_conductor_id) {
    return reserva.estado === "confirmada" ? [reserva] : [];
  }
  const { data } = await supabase
    .from("reservas")
    .select("*")
    .eq("ruta_conductor_id", reserva.ruta_conductor_id)
    .eq("cliente_id", reserva.cliente_id)
    .eq("transportista_id", reserva.transportista_id)
    .eq("estado", "confirmada");
  const filas = (data as Reserva[] | null) ?? [];
  return filas.length > 0 ? filas : reserva.estado === "confirmada" ? [reserva] : [];
}

async function fechaSalida(
  supabase: Awaited<ReturnType<typeof createClient>>,
  reserva: Reserva
): Promise<string> {
  if (reserva.ruta_conductor_id) {
    const { data } = await supabase
      .from("rutas_conductores")
      .select("fecha_salida, fecha_llegada_prevista")
      .eq("id", reserva.ruta_conductor_id)
      .maybeSingle();
    // fecha_salida es solo el día (DATE); la hora de salida está en fecha_llegada_prevista
    if (data?.fecha_llegada_prevista) return String(data.fecha_llegada_prevista);
    if (data?.fecha_salida) return String(data.fecha_salida);
  }
  return reserva.fecha_llegada_prevista;
}

/** Conductor confirma que ha cargado el bulto e inicia el viaje. */
export async function confirmarRecogida(
  reservaId: string
): Promise<{ ok?: boolean; error?: string }> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Tienes que iniciar sesión otra vez." };

  const { data } = await supabase
    .from("reservas")
    .select("*")
    .eq("id", reservaId)
    .maybeSingle();
  if (!data) return { error: "No se ha encontrado la reserva." };
  const reserva = data as Reserva;
  if (reserva.transportista_id !== user.id) {
    return { error: "Solo el conductor puede confirmar la recogida." };
  }

  const filas = await filasConfirmadasMismoViaje(supabase, reserva);
  const ids = filas.map((f) => f.id);
  if (ids.length === 0) {
    if (reserva.estado === "en_transito") return { ok: true };
    return { error: "Esta reserva ya no está pendiente de recogida." };
  }

  const salida = new Date(await fechaSalida(supabase, reserva)).getTime();
  if (
    Number.isFinite(salida) &&
    Date.now() < salida - HORAS_ANTES_EN_CAMINO * 60 * 60 * 1000
  ) {
    return {
      error: `Todavía no puedes confirmar la recogida: se puede como pronto ${HORAS_ANTES_EN_CAMINO} horas antes de la salida.`,
    };
  }

  const ahora = new Date().toISOString();
  const { error } = await supabase
    .from("reservas")
    .update({
      estado: "en_transito",
      en_transito_en: ahora,
    })
    .in("id", ids)
    .eq("transportista_id", user.id)
    .eq("estado", "confirmada");

  if (error) return { error: "No se ha podido confirmar la recogida." };

  await avisarCargaRecogida(reservaId);

  for (const id of ids) {
    revalidatePath(`/reservas/${id}`);
  }
  revalidatePath("/cuenta/viajes");
  return { ok: true };
}

/** Avisa a quien reservó. Si se repite, no crea otro aviso igual. */
export async function avisarCargaRecogida(reservaId: string): Promise<void> {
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
  if (reserva.transportista_id !== user.id) return;
  if (reserva.estado !== "en_transito") return;

  const filas = await filasEnTransitoMismoViaje(supabase, reserva);
  const principal =
    filas.find((item) => item.tipo === "ruta_directa") ?? reserva;
  await crearNotificacion(supabase, {
    user_id: reserva.cliente_id,
    tipo: "reserva_actualizada",
    titulo: "Carga recogida",
    mensaje:
      "El conductor ha confirmado la recogida y ya va de camino. Entra en la reserva para verlo.",
    enlace: `/reservas/${principal.id}`,
  });
}

async function filasEnTransitoMismoViaje(
  supabase: Awaited<ReturnType<typeof createClient>>,
  reserva: Reserva
): Promise<Reserva[]> {
  if (!reserva.ruta_conductor_id) {
    return reserva.estado === "en_transito" ? [reserva] : [];
  }
  const { data } = await supabase
    .from("reservas")
    .select("*")
    .eq("ruta_conductor_id", reserva.ruta_conductor_id)
    .eq("cliente_id", reserva.cliente_id)
    .eq("transportista_id", reserva.transportista_id)
    .eq("estado", "en_transito");
  const filas = (data as Reserva[] | null) ?? [];
  return filas.length > 0 ? filas : reserva.estado === "en_transito" ? [reserva] : [];
}

/** El conductor pulsó confirmar la carga por error. Vuelven los botones. */
export async function deshacerConfirmacionRecogida(
  reservaId: string
): Promise<{ ok?: boolean; revertida?: boolean; error?: string }> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Tienes que iniciar sesión otra vez." };

  const { data } = await supabase
    .from("reservas")
    .select("*")
    .eq("id", reservaId)
    .maybeSingle();
  if (!data) return { error: "No se ha encontrado la reserva." };
  const reserva = data as Reserva;
  if (reserva.transportista_id !== user.id) {
    return { error: "Solo el conductor puede volver atrás." };
  }
  if (reserva.estado !== "en_transito") return { ok: true, revertida: false };

  const filas = await filasEnTransitoMismoViaje(supabase, reserva);
  const ids = filas.map((fila) => fila.id);
  if (ids.length === 0) return { ok: true, revertida: false };

  const admin = createAdminClient();
  if (!admin) return { error: "Servidor no configurado." };
  const { data: cambiadas, error } = await admin
    .from("reservas")
    .update({
      estado: "confirmada",
      en_transito_en: null,
    })
    .in("id", ids)
    .eq("transportista_id", user.id)
    .eq("estado", "en_transito")
    .select("id");

  if (error) return { error: "No se ha podido volver a los botones." };

  for (const id of ids) {
    revalidatePath(`/reservas/${id}`);
  }
  revalidatePath("/cuenta/viajes");
  return { ok: true, revertida: (cambiadas ?? []).length > 0 };
}

/** Conductor rechaza en el punto de recogida por un motivo de inspección. */
export async function rechazarRecogida(
  reservaId: string,
  motivoRaw: string
): Promise<{ ok?: boolean; error?: string }> {
  try {
    if (!isMotivoRechazoRecogida(motivoRaw)) {
      return { error: "Elige un motivo de rechazo." };
    }
    const motivo: MotivoRechazoRecogida = motivoRaw;

    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return { error: "Tienes que iniciar sesión otra vez." };

    const { data } = await supabase
      .from("reservas")
      .select("*")
      .eq("id", reservaId)
      .maybeSingle();
    if (!data) return { error: "No se ha encontrado la reserva." };
    const reserva = data as Reserva;
    if (reserva.transportista_id !== user.id) {
      return { error: "Solo el conductor puede rechazar la recogida." };
    }

    const { data: disputaAbierta } = await supabase
      .from("disputas")
      .select("id")
      .eq("reserva_id", reservaId)
      .eq("estado", "abierta")
      .maybeSingle();
    if (disputaAbierta) {
      return { error: "Hay una disputa abierta. El equipo la está revisando." };
    }

    {
      const {
        cancelacionBloqueadaPorRevisionFueraWeb,
        MENSAJE_CANCELACION_BLOQUEADA,
      } = await import("@/lib/reservas/fuera-web-revision");
      if (cancelacionBloqueadaPorRevisionFueraWeb(reserva)) {
        return { error: MENSAJE_CANCELACION_BLOQUEADA };
      }
    }

    const salida = await fechaSalida(supabase, reserva);
    const politica = politicaCancelacionConductor(reserva.estado, salida);
    if (!politica.puede || politica.tipo !== "total") {
      return { error: "Ya no se puede rechazar la recogida de esta reserva." };
    }

    const admin = createAdminClient();
    if (!admin) return { error: "No se ha podido rechazar. Prueba otra vez." };

    const filas = await filasConfirmadasMismoViaje(supabase, reserva);
    if (filas.length === 0) {
      return { error: "Esta reserva ya no está pendiente de recogida." };
    }

    const principal =
      filas.find((item) => item.tipo === "ruta_directa") ?? reserva;
    const motivoTexto = motivoCancelacionDesdeRecogida(motivo);
    const dinero = await aplicarCancelacionPagada(admin, filas, {
      motivo: motivoTexto,
      tipo: "total",
      pagarAlConductor: false,
    });

    const enlace = `/reservas/${principal.id}`;
    await crearNotificacion(admin, {
      user_id: reserva.cliente_id,
      tipo: "reserva_rechazada",
      titulo: "Recogida rechazada",
      mensaje: `El conductor no ha podido cargar el porte (${labelMotivoRechazoRecogida(motivo)}). El reembolso del 100 % (${formatEur(dinero.reembolsoEur)}) ya está hecho. Lo que tarde tu banco.`,
      enlace,
    });

    enSegundoPlano("cancelacion-hecha-email", () =>
      avisarClienteCancelacionHecha(admin, {
        clienteId: reserva.cliente_id,
        reservaId: principal.id,
        reembolsoEur: dinero.reembolsoEur,
        quienCancelo: "conductor",
      })
    );

    const { data: perfil } = await admin
      .from("profiles")
      .select("display_name")
      .eq("id", user.id)
      .maybeSingle();
    const nombre = perfil?.display_name?.trim() || "Un conductor";
    const label = labelMotivoRechazoRecogida(motivo);
    const adminIds = await idsUsuariosAdmin(admin);
    for (const adminId of adminIds) {
      await crearNotificacion(admin, {
        user_id: adminId,
        tipo: "sistema",
        titulo: TITULO_ALERTA_RECHAZO_RECOGIDA,
        mensaje: `${nombre} rechazó la recogida. Motivo: ${label}`,
        // /reservas/{id} da «no encontrado» a quien no es cliente ni conductor.
        enlace: enlaceChatAdmin(principal.id),
      });
    }
    for (const email of ADMIN_EMAILS) {
      enSegundoPlano("alerta-recogida-email", () =>
        sendAlertaRecogidaAdminEmail({
          to: email,
          conductorNombre: nombre,
          motivo: label,
          reservaId: principal.id,
        })
      );
    }

    for (const fila of filas) {
      revalidatePath(`/reservas/${fila.id}`);
    }
    revalidatePath("/cuenta/viajes");
    revalidatePath("/admin");
    return { ok: true };
  } catch (error) {
    const mensaje =
      error instanceof Error ? error.message : "No se ha podido rechazar.";
    console.error("[rechazar-recogida]", error);
    return { error: mensaje };
  }
}
