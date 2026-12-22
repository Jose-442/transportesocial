"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { obtenerBloqueosEliminacion } from "@/lib/cuenta/eliminacion";
import { ejecutarEliminacionUsuario } from "@/lib/cuenta/ejecutar-eliminacion-usuario";
import { enviarEnlaceRecuperarContrasena } from "@/lib/auth/enviar-recuperacion";
import { createBillingPortalSession } from "@/lib/stripe/billing-portal";
import {
  ERROR_CAMBIO_VEHICULO_CON_VIAJE,
  isDistintivoAmbiental,
  isTipoVehiculo,
  normalizarMatricula,
  vehiculoPideFichaCompleta,
  VEHICULO_ANIO_MAX,
  VEHICULO_ANIO_MIN,
} from "@/lib/vehiculo";
import { tieneViajePublicadoVivo } from "@/lib/cuenta/vehiculo-viaje-vivo";
import {
  normalizarDocumentoIdentidad,
  normalizarTelefonoEs,
} from "@/lib/identidad";
import { supabaseErrorMessage } from "@/lib/supabase/errors";

export async function actualizarNombreMostrar(
  displayName: string
): Promise<{ error?: string; ok?: boolean }> {
  const nombre = displayName.trim();
  if (!nombre || nombre.length < 2) {
    return { error: "El nombre debe tener al menos 2 caracteres." };
  }
  if (nombre.length > 80) {
    return { error: "El nombre es demasiado largo." };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "No autenticado." };

  const { error } = await supabase
    .from("profiles")
    .update({ display_name: nombre })
    .eq("id", user.id);

  if (error) return { error: supabaseErrorMessage(error) };

  revalidatePath("/cuenta");
  revalidatePath(`/perfil/${user.id}`);
  return { ok: true };
}

export async function actualizarSobreTi(
  sobreTi: string
): Promise<{ error?: string; ok?: boolean }> {
  const texto = sobreTi.trim();
  if (texto.length > 280) {
    return { error: "El texto no puede superar 280 caracteres." };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "No autenticado." };

  const { error } = await supabase
    .from("profiles")
    .update({ sobre_ti: texto || null })
    .eq("id", user.id);

  if (error) return { error: supabaseErrorMessage(error) };

  revalidatePath("/cuenta");
  revalidatePath(`/perfil/${user.id}`);
  revalidatePath("/bultos", "layout");
  return { ok: true };
}

export async function actualizarVehiculo(input: {
  marca: string;
  modelo: string;
  anio: string;
  distintivo: string;
  matricula: string;
  tipo: string;
}): Promise<{ error?: string; ok?: boolean }> {
  if (!isTipoVehiculo(input.tipo)) {
    return { error: "Selecciona el tipo de vehículo." };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "No autenticado." };

  if (await tieneViajePublicadoVivo(supabase, user.id)) {
    return { error: ERROR_CAMBIO_VEHICULO_CON_VIAJE };
  }

  if (!vehiculoPideFichaCompleta(input.tipo)) {
    const { error } = await supabase
      .from("profiles")
      .update({
        vehiculo_tipo: input.tipo,
        vehiculo_marca: null,
        vehiculo_modelo: null,
        vehiculo_anio: null,
        distintivo_ambiental: null,
        vehiculo_matricula: null,
      })
      .eq("id", user.id);

    if (error) return { error: supabaseErrorMessage(error) };

    revalidatePath("/cuenta");
    revalidatePath(`/perfil/${user.id}`);
    revalidatePath("/bultos", "layout");
    revalidatePath("/rutas", "layout");
    revalidatePath("/rutas/nueva");
    revalidatePath("/ciudad/nueva");
    revalidatePath("/publicar");
    return { ok: true };
  }

  const marca = input.marca.trim();
  const modelo = input.modelo.trim();
  const anio = parseInt(input.anio, 10);
  const matricula = normalizarMatricula(input.matricula);

  if (!marca || marca.length < 2) {
    return { error: "Indica la marca del vehículo." };
  }
  if (marca.length > 60) {
    return { error: "La marca es demasiado larga." };
  }
  if (!modelo || modelo.length < 1) {
    return { error: "Indica el modelo del vehículo." };
  }
  if (modelo.length > 60) {
    return { error: "El modelo es demasiado largo." };
  }
  if (
    !Number.isInteger(anio) ||
    anio < VEHICULO_ANIO_MIN ||
    anio > VEHICULO_ANIO_MAX
  ) {
    return {
      error: `Indica un año de matriculación válido (${VEHICULO_ANIO_MIN}–${VEHICULO_ANIO_MAX}).`,
    };
  }

  if (!isDistintivoAmbiental(input.distintivo)) {
    return { error: "Selecciona tu distintivo ambiental." };
  }
  if (!matricula) {
    return { error: "Escribe una matrícula válida. Ejemplo: 1234BCD" };
  }

  const { error } = await supabase
    .from("profiles")
    .update({
      vehiculo_marca: marca,
      vehiculo_modelo: modelo,
      vehiculo_anio: anio,
      distintivo_ambiental: input.distintivo,
      vehiculo_matricula: matricula,
      vehiculo_tipo: input.tipo,
    })
    .eq("id", user.id);

  if (error) return { error: supabaseErrorMessage(error) };

  revalidatePath("/cuenta");
  revalidatePath(`/perfil/${user.id}`);
  revalidatePath("/bultos", "layout");
  revalidatePath("/rutas", "layout");
  revalidatePath("/rutas/nueva");
  revalidatePath("/ciudad/nueva");
  revalidatePath("/publicar");
  return { ok: true };
}

export async function actualizarIdentidad(input: {
  telefono: string;
  documento: string;
}): Promise<{
  error?: string;
  errorTelefono?: string;
  errorDocumento?: string;
  ok?: boolean;
}> {
  const telefono = normalizarTelefonoEs(input.telefono);
  if (!telefono) {
    return {
      errorTelefono: "Por favor, introduce un número de teléfono válido",
    };
  }

  const documento = normalizarDocumentoIdentidad(input.documento);
  if (!documento) {
    return {
      errorDocumento:
        "El DNI o NIE introducido no es válido. Revisa los números y la letra",
    };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "No autenticado." };

  const { error } = await supabase
    .from("profiles")
    .update({
      phone: telefono,
      documento_identidad: documento,
    })
    .eq("id", user.id);

  if (error) return { error: supabaseErrorMessage(error) };

  revalidatePath("/cuenta");
  revalidatePath("/rutas/nueva");
  return { ok: true };
}

export async function solicitarCambioContrasena(): Promise<{
  error?: string;
  ok?: boolean;
}> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user?.email) return { error: "No autenticado." };

  return enviarEnlaceRecuperarContrasena(user.email);
}

export async function abrirPortalSuscripcion(): Promise<void> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login?redirect=/cuenta");

  const { data: profile } = await supabase
    .from("profiles")
    .select("stripe_customer_id, subscription_active")
    .eq("id", user.id)
    .single();

  if (!profile?.stripe_customer_id || !profile.subscription_active) {
    redirect("/cuenta");
  }

  const portal = await createBillingPortalSession(profile.stripe_customer_id);
  if (!portal.ok) {
    redirect("/cuenta?error=portal");
  }
  redirect(portal.url);
}

/**
 * Eliminación de cuenta:
 * - Sin historial de reservas: borrado completo del usuario en auth (cascade a profile).
 * - Con historial de reservas: anonimización del perfil + ban permanente en auth
 *   (evita CASCADE que borraría filas de reservas de la otra parte).
 */
export async function eliminarCuentaDefinitivamente(): Promise<{
  error?: string;
}> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "No autenticado." };

  const admin = createAdminClient();
  if (!admin) return { error: "Servidor no configurado." };

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  const saldo = Number(profile?.saldo_acumulado ?? 0);
  const bloqueos = await obtenerBloqueosEliminacion(supabase, user.id, saldo);
  if (bloqueos.length > 0) {
    return {
      error: bloqueos.map((b) => b.mensaje).join(" "),
    };
  }

  const eliminacion = await ejecutarEliminacionUsuario(admin, user.id, profile);
  if (eliminacion.error) {
    return eliminacion;
  }

  await supabase.auth.signOut();
  redirect("/");
}

export async function obtenerBloqueosEliminacionCuenta() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { bloqueos: [], autenticado: false };

  const { data: profile } = await supabase
    .from("profiles")
    .select("saldo_acumulado")
    .eq("id", user.id)
    .single();

  const bloqueos = await obtenerBloqueosEliminacion(
    supabase,
    user.id,
    Number(profile?.saldo_acumulado ?? 0)
  );

  return { bloqueos, autenticado: true };
}
