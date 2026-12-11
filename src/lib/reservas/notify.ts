import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Notificacion, Reserva } from "@/types/database";
import { createAdminClient } from "@/lib/supabase/admin";
import { enviarPushNotificacion } from "@/lib/push/send";
import { enSegundoPlano } from "@/lib/en-segundo-plano";
import {
  agruparReservasMismoCobro,
  idReservaDelAviso,
} from "@/lib/reservas/aviso-viaje";
import {
  mensajeAvisoConductorConfirmada,
  mensajeAvisoConductorPendiente,
} from "@/lib/reservas/rebaja";
import { formatCiudad } from "@/lib/format-ciudad";

function sufijoTramo(
  r: Pick<Reserva, "es_tramo" | "tramo_origen" | "tramo_destino">
): string {
  if (!r.es_tramo || !r.tramo_origen || !r.tramo_destino) return "";
  return ` Tramo: ${formatCiudad(r.tramo_origen)} → ${formatCiudad(r.tramo_destino)}.`;
}

type DbClient = SupabaseClient;

type Aviso = Pick<
  Notificacion,
  "user_id" | "tipo" | "titulo" | "mensaje" | "enlace"
>;

/** Solo tras cobro (o aprobación). Nunca en pendiente_pago: el otro aún no ha pagado. */
const ESTADOS_AVISO_CONDUCTOR: Reserva["estado"][] = [
  "pendiente_aprobacion",
  "confirmada",
  "pagado_escrow",
  "en_transito",
  "entregado",
  "disputa",
];

/** Un solo camino BD: crear_notificacion (solo service_role tras SQL 084). */
export async function crearNotificacion(
  _db: DbClient,
  data: Aviso
): Promise<{ error?: string }> {
  const admin = createAdminClient();
  if (!admin) {
    console.error("[notificacion] sin admin");
    return { error: "No se pudo guardar el aviso." };
  }
  const { error } = await admin.rpc("crear_notificacion", {
    p_user_id: data.user_id,
    p_tipo: data.tipo,
    p_titulo: data.titulo,
    p_mensaje: data.mensaje,
    p_enlace: data.enlace,
  });

  if (error) {
    console.error("[notificacion] rpc crear_notificacion", error.message);
    return { error: "No se pudo guardar el aviso." };
  }

  enSegundoPlano("push-notificacion", () =>
    enviarPushNotificacion({
      userId: data.user_id,
      titulo: data.titulo,
      mensaje: data.mensaje,
      enlace: data.enlace,
    })
  );

  return {};
}

export async function asegurarAvisosConductor(
  db: DbClient,
  userId: string,
  reservas: Reserva[]
) {
  const mias = reservas.filter(
    (r) =>
      r.transportista_id === userId && ESTADOS_AVISO_CONDUCTOR.includes(r.estado)
  );
  if (mias.length === 0) return;

  const grupos = agruparReservasMismoCobro(mias);
  const enlaces = [
    ...new Set(grupos.map((grupo) => `/reservas/${idReservaDelAviso(grupo)}`)),
  ];
  const enlacesChat = mias.map((r) => `/reservas/${r.id}/chat`);
  const { data: ya } = await db
    .from("notificaciones")
    .select("enlace")
    .eq("user_id", userId)
    .in("enlace", [
      ...enlaces,
      ...enlacesChat,
      ...mias.map((r) => `/reservas/${r.id}`),
    ]);
  const vistos = new Set((ya ?? []).map((n) => n.enlace).filter(Boolean));

  for (const grupo of grupos) {
    const idAviso = idReservaDelAviso(grupo);
    const yaTieneAviso = grupo.some(
      (r) =>
        vistos.has(`/reservas/${r.id}`) ||
        vistos.has(`/reservas/${r.id}/chat`)
    );
    if (yaTieneAviso) continue;
    const r = grupo.find((item) => item.id === idAviso) ?? grupo[0];
    if (!r) continue;
    const enlace = `/reservas/${idAviso}`;
    const pendiente = r.estado === "pendiente_aprobacion";
    const pideRebaja = Boolean(r.pide_rebaja);
    const esTramo =
      Boolean(r.es_tramo) || grupo.some((item) => Boolean(item.es_tramo));
    const creada = await crearNotificacion(db, {
      user_id: userId,
      tipo: pendiente ? "reserva_pendiente_aprobacion" : "reserva_confirmada",
      titulo: pendiente
        ? pideRebaja
          ? esTramo
            ? "Hay una solicitud de rebaja (tramo)"
            : "Hay una solicitud de rebaja"
          : "Nueva solicitud de reserva"
        : "Nueva reserva confirmada",
      mensaje: `${
        pendiente
          ? mensajeAvisoConductorPendiente(pideRebaja, esTramo)
          : mensajeAvisoConductorConfirmada(pideRebaja, esTramo)
      }${sufijoTramo(r)}`,
      enlace: pendiente ? enlace : `/reservas/${idAviso}/chat`,
    });
    if (creada.error) {
      console.error("[avisos] conductor", userId, enlace, creada.error);
      continue;
    }
    for (const item of grupo) {
      vistos.add(`/reservas/${item.id}`);
      vistos.add(`/reservas/${item.id}/chat`);
    }
  }
}
