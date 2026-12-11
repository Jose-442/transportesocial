"use server";

import { revalidatePath } from "next/cache";
import { getAdminDb, requireAdminUser } from "@/lib/admin/require-admin";
import { createClient } from "@/lib/supabase/server";
import { TITULO_AVISO_REVISION_CHAT } from "@/lib/chat/acuerdo-fuera-web";
import { liberarRevisionFueraWeb } from "@/lib/reservas/fuera-web-revision";
import {
  enlaceChatAdmin,
  TITULO_AVISO_SEGUNDA_CANCELACION,
} from "@/lib/reservas/segunda-cancelacion";
import type { EstadoReserva, Reserva } from "@/types/database";

export type AlertaSegundaCancelacion = {
  id: string;
  mensaje: string;
  enlace: string;
  created_at: string;
};

async function loadAlertasPorTitulo(
  titulo: string
): Promise<AlertaSegundaCancelacion[]> {
  await requireAdminUser();
  const admin = getAdminDb();
  if (!admin) return [];

  const { data } = await admin
    .from("notificaciones")
    .select("id, mensaje, enlace, created_at, leida")
    .eq("titulo", titulo)
    .eq("leida", false)
    .order("created_at", { ascending: false })
    .limit(20);

  // Varios admins reciben el mismo aviso → una sola fila por enlace.
  const vistos = new Set<string>();
  return ((data ?? []) as {
    id: string;
    mensaje: string;
    enlace: string | null;
    created_at: string;
  }[])
    .filter((n) => Boolean(n.enlace))
    .filter((n) => {
      const clave = String(n.enlace);
      if (vistos.has(clave)) return false;
      vistos.add(clave);
      return true;
    })
    .map((n) => ({
      id: n.id,
      mensaje: n.mensaje,
      enlace: n.enlace as string,
      created_at: n.created_at,
    }));
}

export async function loadAlertasSegundaCancelacion(): Promise<
  AlertaSegundaCancelacion[]
> {
  return loadAlertasPorTitulo(TITULO_AVISO_SEGUNDA_CANCELACION);
}

export async function loadAlertasRevisionChat(): Promise<
  AlertaSegundaCancelacion[]
> {
  return loadAlertasPorTitulo(TITULO_AVISO_REVISION_CHAT);
}

export async function liberarCancelacionTrasRevisionChat(reservaId: string) {
  await requireAdminUser();
  const admin = getAdminDb();
  if (!admin) return { error: "No se ha podido guardar." };

  const { data } = await admin
    .from("reservas")
    .select("id, ruta_conductor_id, cliente_id, transportista_id, fuera_web_revision_en, fuera_web_ok_en")
    .eq("id", reservaId)
    .maybeSingle();
  if (!data) return { error: "No se ha encontrado la reserva." };

  const reserva = data as Pick<
    Reserva,
    | "id"
    | "ruta_conductor_id"
    | "cliente_id"
    | "transportista_id"
    | "fuera_web_revision_en"
    | "fuera_web_ok_en"
  >;
  if (!reserva.fuera_web_revision_en) {
    return { error: "Este viaje no tiene revisión pendiente." };
  }
  if (reserva.fuera_web_ok_en) {
    return { ok: true };
  }

  const liberada = await liberarRevisionFueraWeb(admin, reserva);
  if ("error" in liberada) return liberada;

  const { data: avisos } = await admin
    .from("notificaciones")
    .select("id")
    .eq("titulo", TITULO_AVISO_REVISION_CHAT)
    .eq("enlace", `/admin/reservas/${reservaId}/chat`)
    .eq("leida", false);
  for (const aviso of avisos ?? []) {
    await admin
      .from("notificaciones")
      .update({ leida: true })
      .eq("id", aviso.id);
  }

  revalidatePath(`/admin/reservas/${reservaId}/chat`);
  revalidatePath("/admin");
  revalidatePath(`/reservas/${reservaId}`);
  return { ok: true };
}

export type AdminChatMensaje = {
  id: string;
  remitente_id: string;
  remitente_nombre: string;
  cuerpo: string;
  created_at: string;
  eliminado: boolean;
  editado_en: string | null;
};

export type AdminChatVista = {
  reservaId: string;
  estado: EstadoReserva | null;
  motivoCancelacion: string | null;
  clienteNombre: string;
  conductorNombre: string;
  quienCancelo: string | null;
  revisionFueraWebPendiente: boolean;
  mensajes: AdminChatMensaje[];
  aviso: string | null;
};

type FilaRpc = {
  mensaje_id: string;
  remitente_id: string;
  cuerpo: string;
  created_at: string;
  eliminado: boolean;
  editado_en: string | null;
};

export async function loadAdminChat(
  reservaId: string
): Promise<AdminChatVista | { error: string }> {
  const user = await requireAdminUser();
  const supabase = await createClient();
  const admin = getAdminDb();
  const lector = admin ?? supabase;

  // Cada admin tiene su copia del aviso: al abrirlo uno, se quitan todas
  // (si no, el recuadro amarillo sigue hasta que entran todos los admins).
  // La revisión del chat se queda hasta que se libera con el botón.
  if (admin) {
    await admin
      .from("notificaciones")
      .update({ leida: true })
      .eq("enlace", enlaceChatAdmin(reservaId))
      .eq("leida", false)
      .neq("titulo", TITULO_AVISO_REVISION_CHAT);
  }

  const { data: reserva } = await lector
    .from("reservas")
    .select(
      "id, estado, cliente_id, transportista_id, motivo_cancelacion, fuera_web_revision_en, fuera_web_ok_en"
    )
    .eq("id", reservaId)
    .maybeSingle();

  // Primero service_role (no depende del correo de la sesión).
  let filas: FilaRpc[] = [];
  let falloLectura = false;
  let errorLectura: string | null = null;

  if (admin) {
    const { data: otras, error: otrasError } = await admin.rpc(
      "admin_leer_chat",
      { p_reserva_id: reservaId }
    );
    if (!otrasError && Array.isArray(otras)) {
      filas = otras as FilaRpc[];
    } else {
      falloLectura = true;
      errorLectura = otrasError?.message ?? null;
    }
  }

  if (filas.length === 0) {
    const { data: rpcFilas, error: rpcError } = await supabase.rpc(
      "admin_leer_chat",
      { p_reserva_id: reservaId }
    );
    if (!rpcError && Array.isArray(rpcFilas)) {
      filas = rpcFilas as FilaRpc[];
      falloLectura = false;
      errorLectura = null;
    } else if (rpcError) {
      falloLectura = true;
      errorLectura = rpcError.message;
    }
  }

  const ids = [
    ...new Set(
      [
        reserva?.cliente_id,
        reserva?.transportista_id,
        ...filas.map((f) => f.remitente_id),
      ].filter((id): id is string => Boolean(id))
    ),
  ];
  const nombres = new Map<string, string>();
  if (ids.length > 0) {
    const { data: perfiles } = await lector
      .from("profiles")
      .select("id, display_name")
      .in("id", ids);
    for (const p of perfiles ?? []) {
      nombres.set(p.id, p.display_name?.trim() || "Usuario");
    }
  }

  void user;

  const motivo = reserva?.motivo_cancelacion ?? "";
  let quienCancelo: string | null = null;
  if (motivo.includes("quien reservó") && reserva) {
    quienCancelo = `Canceló quien reservó: ${nombres.get(reserva.cliente_id) ?? "Usuario"}`;
  } else if (motivo.includes("conductor") && reserva) {
    quienCancelo = `Canceló el conductor: ${nombres.get(reserva.transportista_id) ?? "Usuario"}`;
  }

  const revisionFueraWebPendiente = Boolean(
    reserva?.fuera_web_revision_en && !reserva?.fuera_web_ok_en
  );

  return {
    reservaId,
    estado: (reserva?.estado as EstadoReserva | undefined) ?? null,
    motivoCancelacion: reserva?.motivo_cancelacion ?? null,
    clienteNombre: reserva
      ? (nombres.get(reserva.cliente_id) ?? "Usuario")
      : "Usuario",
    conductorNombre: reserva
      ? (nombres.get(reserva.transportista_id) ?? "Usuario")
      : "Usuario",
    quienCancelo,
    revisionFueraWebPendiente,
    mensajes: filas.map((f) => ({
      id: f.mensaje_id,
      remitente_id: f.remitente_id,
      remitente_nombre: nombres.get(f.remitente_id) ?? "Usuario",
      cuerpo: f.cuerpo,
      created_at: f.created_at,
      eliminado: Boolean(f.eliminado),
      editado_en: f.editado_en,
    })),
    aviso:
      falloLectura && filas.length === 0
        ? errorLectura?.toLowerCase().includes("no autorizado")
          ? "No autorizado a leer este chat con esta cuenta. Usa el correo de administración o pega el SQL 076_admin_leer_chat_ambos_correos."
          : "Aún no se pueden leer. Pega en Supabase el SQL 076_admin_leer_chat_ambos_correos (o 039 si aún no lo pegaste)."
        : null,
  };
}
