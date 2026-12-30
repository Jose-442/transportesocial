import type { SupabaseClient } from "@supabase/supabase-js";
import { ESTADOS_RESERVA_OCUPAN, sincronizarOcupacionRuta } from "@/lib/capacidad/ocupacion";
import { guardarViajeYaPagado } from "@/lib/descuentos/aplicar-primer-viaje";
import { getStripeServer, isStripeConfigured } from "@/lib/stripe/server";
import { syncProfileSubscription } from "@/lib/stripe/sync-subscription";

export const NOMBRE_USUARIO_ELIMINADO = "Usuario eliminado";

/** El correo real queda libre para volver a registrarse. */
export function correoCuentaEliminada(userId: string): string {
  return `cuenta-eliminada-${userId}@example.invalid`;
}

type ProfileEliminacion = {
  stripe_subscription_id: string | null;
  stripe_customer_id: string | null;
};

function motivoFalloEliminacion(
  error: { message?: string; status?: number; code?: string } | null,
  contexto: string
): string {
  const raw = (error?.message ?? "").trim();
  const status = error?.status;
  if (
    status === 401 ||
    status === 403 ||
    /not allowed|unauthorized|invalid jwt|invalid api key|forbidden/i.test(raw)
  ) {
    return "No se ha podido eliminar: el servidor no tiene permiso para borrar cuentas.";
  }
  if (/database error deleting user|foreign key|violates/i.test(raw)) {
    return "No se ha podido eliminar: esta cuenta todavía tiene reservas u otros datos ligados. Ciérralos antes.";
  }
  if (/user not found/i.test(raw)) {
    return "No se ha podido eliminar: esta cuenta ya no existe.";
  }
  if (raw && !/\b(the|and|missing|invalid|denied|failed|unable|please|unauthorized|forbidden|database error)\b/i.test(raw)) {
    return `${contexto} ${raw}`;
  }
  return `${contexto} Inténtalo de nuevo.`;
}

async function liberarReservasSinPagar(
  admin: SupabaseClient,
  userId: string
): Promise<void> {
  const { data: sinPagar } = await admin
    .from("reservas")
    .select("id, ruta_conductor_id, anuncio_bulto_id, oferta_precio_id")
    .or(`cliente_id.eq.${userId},transportista_id.eq.${userId}`)
    .eq("estado", "pendiente_pago");

  const filas = sinPagar ?? [];
  if (filas.length === 0) return;

  await admin
    .from("reservas")
    .update({ estado: "cancelado" })
    .in(
      "id",
      filas.map((fila) => fila.id)
    );

  const rutaIds = [
    ...new Set(
      filas
        .map((fila) => fila.ruta_conductor_id)
        .filter((id): id is string => Boolean(id))
    ),
  ];
  for (const rutaId of rutaIds) {
    await sincronizarOcupacionRuta(admin, rutaId);
  }

  for (const fila of filas) {
    if (!fila.anuncio_bulto_id) continue;
    const { count } = await admin
      .from("reservas")
      .select("id", { count: "exact", head: true })
      .eq("anuncio_bulto_id", fila.anuncio_bulto_id)
      .in("estado", ESTADOS_RESERVA_OCUPAN);
    if ((count ?? 0) === 0) {
      await admin
        .from("anuncios_bultos")
        .update({ estado: "activo" })
        .eq("id", fila.anuncio_bulto_id)
        .eq("estado", "reservado");
    }
    if (fila.oferta_precio_id) {
      await admin
        .from("ofertas_precio")
        .update({ estado: "pendiente" })
        .eq("id", fila.oferta_precio_id)
        .eq("estado", "aceptada");
    }
  }
}

export async function ejecutarEliminacionUsuario(
  admin: SupabaseClient,
  userId: string,
  profile: ProfileEliminacion | null
): Promise<{ error?: string }> {
  if (profile?.stripe_subscription_id && isStripeConfigured()) {
    try {
      const stripe = getStripeServer();
      await stripe.subscriptions.cancel(profile.stripe_subscription_id);
      await syncProfileSubscription(admin, userId, {
        subscription_active: false,
        subscription_ends_at: new Date().toISOString(),
        stripe_customer_id: profile.stripe_customer_id,
        stripe_subscription_id: null,
      });
    } catch {
      return {
        error:
          "No se pudo cancelar la suscripción. Inténtalo de nuevo o contacta con soporte.",
      };
    }
  }

  await admin
    .from("rutas_conductores")
    .update({
      estado: "cancelada",
      motivo_cancelacion: "cuenta_eliminada",
    })
    .eq("user_id", userId)
    .in("estado", ["activa", "reservada"]);

  await admin
    .from("anuncios_bultos")
    .update({ estado: "cancelado" })
    .eq("user_id", userId)
    .in("estado", ["activo", "reservado"]);

  await liberarReservasSinPagar(admin, userId);

  const guardado = await guardarViajeYaPagado(userId);
  if (!guardado) {
    const { data: pagadas } = await admin
      .from("reservas")
      .select("id, estado, pagada_en")
      .eq("cliente_id", userId)
      .limit(200);
    const tuvoViajePagado = (pagadas ?? []).some(
      (fila) =>
        Boolean(fila.pagada_en) ||
        [
          "pendiente_aprobacion",
          "confirmada",
          "pagado_escrow",
          "en_transito",
          "entregado",
          "disputa",
          "liberado",
        ].includes(String(fila.estado))
    );
    if (tuvoViajePagado) {
      return {
        error:
          "No se ha podido guardar el DNI y el teléfono de los viajes ya pagados. Inténtalo de nuevo.",
      };
    }
  }

  await admin
    .from("descuentos_primer_viaje")
    .delete()
    .eq("cliente_id", userId)
    .is("pagado_en", null);

  const { count: totalReservas } = await admin
    .from("reservas")
    .select("id", { count: "exact", head: true })
    .or(`cliente_id.eq.${userId},transportista_id.eq.${userId}`);

  if ((totalReservas ?? 0) === 0) {
    const { error: deleteError } = await admin.auth.admin.deleteUser(userId);
    if (deleteError) {
      return {
        error: motivoFalloEliminacion(
          deleteError,
          "No se ha podido borrar el acceso a la cuenta."
        ),
      };
    }
    return {};
  }

  const { error: profileError } = await admin
    .from("profiles")
    .update({
      display_name: NOMBRE_USUARIO_ELIMINADO,
      avatar_url: null,
      sobre_ti: null,
      vehiculo_marca: null,
      vehiculo_modelo: null,
      vehiculo_anio: null,
      vehiculo_tipo: null,
      vehiculo_matricula: null,
      distintivo_ambiental: null,
      phone: null,
      documento_identidad: null,
      phone_verified: false,
      documento_verificado: false,
      aceptacion_automatica: false,
      subscription_active: false,
      stripe_subscription_id: null,
    })
    .eq("id", userId);

  if (profileError) {
    return {
      error: motivoFalloEliminacion(
        profileError,
        "No se han podido borrar o anonimizar los datos de la ficha."
      ),
    };
  }

  const { data: fotos } = await admin.storage.from("avatars").list(userId);
  if (fotos && fotos.length > 0) {
    await admin.storage
      .from("avatars")
      .remove(fotos.map((foto) => `${userId}/${foto.name}`));
  }

  const { error: banError } = await admin.auth.admin.updateUserById(userId, {
    ban_duration: "876000h",
    email: correoCuentaEliminada(userId),
    email_confirm: true,
  });
  if (banError) {
    return {
      error: motivoFalloEliminacion(
        banError,
        "No se ha podido cerrar el acceso a la cuenta."
      ),
    };
  }

  return {};
}
