"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { supabaseErrorMessage } from "@/lib/supabase/errors";
import { rutaOfreceBulto } from "@/lib/espacio-opciones";
import { crearNotificacion } from "@/lib/reservas/notify";
import {
  HORAS_ANTES_EN_CAMINO,
  plazoReclamacionDesdeLlegada,
} from "@/lib/reservas/timing";
import { cookies } from "next/headers";
import { EDITAR_RESERVA_COOKIE } from "@/lib/form-draft";
import {
  createTripCheckoutSession,
  recuperarPagoPendiente,
} from "@/lib/stripe/trip-checkout";
import { horaDeAnuncio, separarHoraOculta } from "@/lib/bulto-hora";
import { combineDateAndTime } from "@/lib/datetime-form";
import { esReservaDePlazas } from "@/lib/reservas/labels";
import { ESTADOS_RESERVA_OCUPAN, sincronizarOcupacionRuta } from "@/lib/capacidad/ocupacion";
import { salidaYaPasada } from "@/lib/cuenta/salida-pasada";
import {
  cabeRebaja,
  faltaColumnaRebaja,
  marcoPideRebaja,
} from "@/lib/reservas/rebaja";
import {
  incluyeBulto,
  isTipoSolicitud,
  necesidadRestanteTrasOferta,
  tipoSolicitudDesdeDesglose,
  type OfertaDesglose,
} from "@/lib/solicitud-viaje";
import type { AnuncioBulto, OfertaPrecio, Reserva } from "@/types/database";
import { datosCaeAlCrearReserva } from "@/lib/cae-reserva";
import { guardarBonoDeReserva } from "@/lib/bono-energetico-guardar";
import { leerDeclaracionPorteReserva } from "@/lib/porte-reserva";
import { textoDescripcionBulto } from "@/lib/reservas/labels";
import { identidadListaParaPagar } from "@/lib/identidad-pago";
import { cargarParadasPorRutas } from "@/lib/rutas/cargar-paradas";
import { esTramoElegido, puntosRuta } from "@/lib/rutas/paradas";

async function leerTramoDelFormulario(
  supabase: Awaited<ReturnType<typeof createClient>>,
  ruta: { id: string; origen: string; destino: string },
  formData: FormData,
  { obligatorio }: { obligatorio: boolean }
): Promise<
  | { error: string }
  | {
      tramo_origen: string | null;
      tramo_destino: string | null;
      es_tramo: boolean;
    }
> {
  const tramoOrigen = String(formData.get("tramo_origen") ?? "").trim();
  const tramoDestino = String(formData.get("tramo_destino") ?? "").trim();
  const paradasMap = await cargarParadasPorRutas(supabase, [ruta.id]);
  const puntos = puntosRuta(
    ruta.origen,
    ruta.destino,
    paradasMap.get(ruta.id) ?? []
  );
  if (puntos.length < 3) {
    return { tramo_origen: null, tramo_destino: null, es_tramo: false };
  }
  if (!tramoOrigen && !tramoDestino) {
    if (obligatorio) {
      return { error: "Elige el tramo que necesitas (subida y bajada)." };
    }
    return {
      tramo_origen: null,
      tramo_destino: null,
      es_tramo: String(formData.get("es_tramo") ?? "").trim() === "1",
    };
  }
  if (!tramoOrigen || !tramoDestino) {
    return { error: "Elige el tramo que necesitas (subida y bajada)." };
  }
  const i0 = puntos.indexOf(tramoOrigen);
  const i1 = puntos.indexOf(tramoDestino);
  if (i0 < 0 || i1 < 0 || i1 <= i0) {
    return { error: "La bajada tiene que ser después de la subida." };
  }
  return {
    tramo_origen: tramoOrigen,
    tramo_destino: tramoDestino,
    es_tramo: esTramoElegido(puntos, tramoOrigen, tramoDestino),
  };
}

async function errorSiFaltaIdentidadParaPagar(
  supabase: Awaited<ReturnType<typeof createClient>>,
  userId: string
): Promise<string | null> {
  const { data } = await supabase
    .from("profiles")
    .select("phone, documento_identidad")
    .eq("id", userId)
    .maybeSingle();
  const identidad = identidadListaParaPagar(data ?? {});
  return identidad.ok ? null : identidad.error;
}

function fechaLlegadaDesdeBulto(bulto: AnuncioBulto): string {
  const hora = horaDeAnuncio(bulto.descripcion, bulto.medidas);
  if (!bulto.fecha_limite) {
    return new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
  }
  const dia = String(bulto.fecha_limite).slice(0, 10);
  const reloj = hora && /^\d{2}:\d{2}$/.test(hora) ? hora : "23:59";
  return (
    combineDateAndTime(dia, reloj) ??
    new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString()
  );
}

async function pendientesDelMismoViaje(
  supabase: Awaited<ReturnType<typeof createClient>>,
  userId: string,
  reserva: Reserva
): Promise<Reserva[]> {
  if (!reserva.ruta_conductor_id) return [reserva];
  const { data } = await supabase
    .from("reservas")
    .select("*")
    .eq("ruta_conductor_id", reserva.ruta_conductor_id)
    .eq("cliente_id", userId)
    .eq("estado", "pendiente_pago");
  const filas = (data as Reserva[] | null) ?? [];
  return filas.length > 0 ? filas : [reserva];
}

async function reservasMismoViaje(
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
    .neq("estado", "cancelado");
  const filas = (data as Reserva[] | null) ?? [];
  return filas.length > 0 ? filas : [reserva];
}

async function getReservaParticipante(reservaId: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data } = await supabase
    .from("reservas")
    .select("*")
    .eq("id", reservaId)
    .single();

  if (!data) return null;
  const reserva = data as Reserva;
  if (reserva.cliente_id !== user.id && reserva.transportista_id !== user.id) {
    return null;
  }

  return { user, reserva, supabase };
}

export async function solicitarReservaRuta(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { error: "Debes iniciar sesión para reservar." };

  const rutaId = String(formData.get("ruta_id"));
  const descripcion = String(formData.get("bulto_descripcion") ?? "").trim();
  const medidas = String(formData.get("bulto_medidas") ?? "").trim();

  const { data: ruta } = await supabase
    .from("rutas_conductores")
    .select("*")
    .eq("id", rutaId)
    .single();

  if (!ruta || (ruta.estado !== "activa" && ruta.estado !== "reservada")) {
    return { error: "Este viaje ya no está disponible." };
  }

  if (
    salidaYaPasada(
      String(ruta.fecha_llegada_prevista || ruta.fecha_salida || "")
    )
  ) {
    return { error: "Este viaje ya ha salido. No se puede reservar." };
  }

  if (!rutaOfreceBulto(ruta.espacio_disponible)) {
    return { error: "Este viaje no ofrece espacio para bultos." };
  }

  if (ruta.user_id === user.id) {
    return { error: "No puedes reservar tu propio viaje." };
  }

  const faltaIdentidad = await errorSiFaltaIdentidadParaPagar(supabase, user.id);
  if (faltaIdentidad) return { error: faltaIdentidad };

  const porte = await leerDeclaracionPorteReserva(supabase, user.id, formData);
  if ("error" in porte) return { error: porte.error };

  const bultoDescripcion = textoDescripcionBulto(descripcion);
  const espacioTamanoReserva = String(
    formData.get("espacio_tamano_bulto") ?? ""
  ).trim();
  const { data: reservaIdRaw, error } = await supabase.rpc(
    "reservar_bulto_ruta_atomica",
    {
      p_ruta_id: rutaId,
      p_cliente_id: user.id,
      p_bulto_descripcion: bultoDescripcion,
      p_bulto_medidas: medidas || null,
      p_es_tramo: false,
      p_tramo_origen: null,
      p_tramo_destino: null,
      p_pide_rebaja: false,
      p_espacio_tamano: espacioTamanoReserva || null,
    }
  );

  if (error || !reservaIdRaw) {
    const msg = error?.message ?? "";
    if (/ya tiene una reserva|ya ha salido|ya no está disponible|propio viaje|tamaño/i.test(msg)) {
      return { error: msg.replace(/^.*?:\s*/, "") || msg };
    }
    if (/Could not find the function|reservar_bulto_ruta_atomica/i.test(msg)) {
      return {
        error:
          "Falta aplicar el SQL 097 en Supabase (precios por tamaño de bulto). Sin eso no se puede reservar con seguridad.",
      };
    }
    return { error: supabaseErrorMessage(error) };
  }

  const reserva = { id: String(reservaIdRaw) };
  await supabase
    .from("reservas")
    .update({
      ...porte,
      ...datosCaeAlCrearReserva({
        origen: ruta.origen,
        destino: ruta.destino,
        clienteId: user.id,
        numPasajeros: 0,
      }),
    })
    .eq("id", reserva.id);

  const checkout = await createTripCheckoutSession(reserva.id);
  if (!checkout.ok) {
    return { error: checkout.error };
  }

  revalidatePath(`/rutas/${rutaId}`);
  return { checkoutUrl: checkout.url, reservaId: reserva.id };
}

export async function solicitarReservaViaje(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { error: "Debes iniciar sesión para reservar." };

  const rutaId = String(formData.get("ruta_id"));
  const descripcion = String(formData.get("bulto_descripcion") ?? "").trim();
  const medidas = String(formData.get("bulto_medidas") ?? "").trim();
  const quiereBulto = String(formData.get("lleva_bulto") ?? "").trim() === "1";
  const cantidadRaw = Number(formData.get("cantidad") ?? 0);
  const cantidadPlazas =
    Number.isInteger(cantidadRaw) && cantidadRaw > 0 ? cantidadRaw : 0;
  const ofertaId = String(formData.get("oferta_id") ?? "");
  const pideRebajaForm = marcoPideRebaja(formData.get("pide_rebaja"));

  const { data: ruta } = await supabase
    .from("rutas_conductores")
    .select("*")
    .eq("id", rutaId)
    .single();

  if (!ruta || (ruta.estado !== "activa" && ruta.estado !== "reservada")) {
    return { error: "Este viaje ya no está disponible." };
  }

  if (
    salidaYaPasada(
      String(ruta.fecha_llegada_prevista || ruta.fecha_salida || "")
    )
  ) {
    return { error: "Este viaje ya ha salido. No se puede reservar." };
  }

  if (ruta.user_id === user.id) {
    return { error: "No puedes reservar tu propio viaje." };
  }

  const ofreceBulto = rutaOfreceBulto(ruta.espacio_disponible);
  const conBulto = ofreceBulto && quiereBulto;
  if (!conBulto && cantidadPlazas < 1) {
    return {
      error: ofreceBulto
        ? "Indica si envías un bulto o elige al menos una plaza."
        : "Elige al menos una plaza.",
    };
  }

  const tramo = await leerTramoDelFormulario(supabase, ruta, formData, {
    obligatorio: true,
  });
  if ("error" in tramo) return { error: tramo.error };
  const esTramo = tramo.es_tramo;

  const faltaIdentidad = await errorSiFaltaIdentidadParaPagar(supabase, user.id);
  if (faltaIdentidad) return { error: faltaIdentidad };

  let reservaPrincipalId: string | null = null;
  let bultoCreadoEnEstaPeticion = false;

  if (conBulto) {
    if (pideRebajaForm && !cabeRebaja(ruta.fecha_llegada_prevista)) {
      return {
        error: "La rebaja solo se puede solicitar hasta 48 horas antes del viaje.",
      };
    }

    const porte = await leerDeclaracionPorteReserva(supabase, user.id, formData);
    if ("error" in porte) return { error: porte.error };

    // Si ya había bulto pendiente (SQL 085 reutiliza), no anularlo si falla la plaza.
    const { data: bultoPendienteAntes } = await supabase
      .from("reservas")
      .select("id")
      .eq("ruta_conductor_id", rutaId)
      .eq("cliente_id", user.id)
      .eq("tipo", "ruta_directa")
      .eq("estado", "pendiente_pago")
      .maybeSingle();

    const espacioTamanoReserva = String(
      formData.get("espacio_tamano_bulto") ?? ""
    ).trim();
    const { data: reservaIdRaw, error } = await supabase.rpc(
      "reservar_bulto_ruta_atomica",
      {
        p_ruta_id: rutaId,
        p_cliente_id: user.id,
        p_bulto_descripcion: textoDescripcionBulto(descripcion),
        p_bulto_medidas: medidas || null,
        p_es_tramo: Boolean(esTramo),
        p_tramo_origen: tramo.tramo_origen ?? null,
        p_tramo_destino: tramo.tramo_destino ?? null,
        p_pide_rebaja: Boolean(pideRebajaForm),
        p_espacio_tamano: espacioTamanoReserva || null,
      }
    );

    if (error || !reservaIdRaw) {
      const msg = error?.message ?? "";
      if (faltaColumnaRebaja(msg)) {
        return {
          error:
            "La rebaja todavía no se puede pedir. Reserva otra vez sin marcarla.",
        };
      }
      if (/ya tiene una reserva|ya ha salido|ya no está disponible|propio viaje|tamaño/i.test(msg)) {
        return { error: msg.replace(/^.*?:\s*/, "") || msg };
      }
      if (/Could not find the function|reservar_bulto_ruta_atomica/i.test(msg)) {
        return {
          error:
            "Falta aplicar el SQL 097 en Supabase (precios por tamaño de bulto). Sin eso no se puede reservar con seguridad.",
        };
      }
      return { error: supabaseErrorMessage(error) };
    }

    reservaPrincipalId = String(reservaIdRaw);
    bultoCreadoEnEstaPeticion = !bultoPendienteAntes?.id;
    await supabase
      .from("reservas")
      .update({
        ...porte,
        ...datosCaeAlCrearReserva({
          origen: ruta.origen,
          destino: ruta.destino,
          clienteId: user.id,
          numPasajeros: 0,
        }),
      })
      .eq("id", reservaPrincipalId);
  }

  if (cantidadPlazas >= 1) {
    const plazaForm = new FormData();
    plazaForm.set("oferta_id", ofertaId);
    plazaForm.set("cantidad", String(cantidadPlazas));
    if (esTramo) plazaForm.set("es_tramo", "1");
    if (tramo.tramo_origen) {
      plazaForm.set("tramo_origen", tramo.tramo_origen);
      plazaForm.set("tramo_destino", tramo.tramo_destino ?? "");
    }
    if (!conBulto && pideRebajaForm) plazaForm.set("pide_rebaja", "1");
    const plaza = await solicitarReservaCapacidadSinCheckout(plazaForm);
    if ("error" in plaza) {
      // No dejar el bulto pillando el viaje si la plaza falló.
      if (bultoCreadoEnEstaPeticion && reservaPrincipalId) {
        await supabase
          .from("reservas")
          .update({
            estado: "cancelado",
            motivo_cancelacion:
              "No se pudo completar la reserva de plazas. El bulto se ha anulado.",
          })
          .eq("id", reservaPrincipalId)
          .eq("estado", "pendiente_pago");
        await sincronizarOcupacionRuta(supabase, rutaId);
      }
      return { error: plaza.error };
    }
    if (!reservaPrincipalId) {
      reservaPrincipalId = plaza.reservaId;
    }
  }

  if (!reservaPrincipalId) {
    return { error: "No se pudo crear la reserva." };
  }

  const checkout = await createTripCheckoutSession(reservaPrincipalId);
  if (!checkout.ok) {
    return { error: checkout.error, reservaId: reservaPrincipalId };
  }

  return { checkoutUrl: checkout.url, reservaId: reservaPrincipalId };
}

async function solicitarReservaCapacidadSinCheckout(formData: FormData): Promise<
  { error: string } | { reservaId: string }
> {
  const result = await solicitarReservaCapacidad(formData, { conPago: false });
  if (result.error) return { error: result.error };
  if (!result.reservaId) return { error: "No se pudo crear la reserva de plazas." };
  return { reservaId: result.reservaId };
}

export async function comprobarPagoReserva(
  _prev: { error?: string } | null,
  formData: FormData
): Promise<{ error?: string }> {
  const reservaId = String(formData.get("reserva_id") ?? "").trim();
  if (!reservaId) {
    return { error: "No se ha podido comprobar el pago." };
  }
  try {
    const recuperado = await recuperarPagoPendiente(reservaId, {
      permitirListado: true,
    });
    if (recuperado.recovered) {
      redirect(`/reservas/${reservaId}`);
    }
    return {
      error:
        recuperado.error ??
        "No se encontró el cobro ya hecho. No uses Completar pago.",
    };
  } catch (error) {
    const digest =
      typeof error === "object" && error && "digest" in error
        ? String((error as { digest?: string }).digest)
        : "";
    if (digest.startsWith("NEXT_REDIRECT")) {
      throw error;
    }
    console.error("[comprobarPagoReserva]", error);
    return { error: "No se ha podido comprobar el pago. Prueba otra vez." };
  }
}

export async function iniciarPagoReserva(formData: FormData): Promise<void> {
  const reservaId = String(formData.get("reserva_id") ?? "").trim();
  if (!reservaId) return;

  let checkout: Awaited<ReturnType<typeof createTripCheckoutSession>>;
  try {
    checkout = await createTripCheckoutSession(reservaId);
  } catch (error) {
    console.error("[iniciarPagoReserva]", error);
    redirect(
      `/reservas/${reservaId}?err=${encodeURIComponent("No se pudo abrir el pago. Prueba otra vez.")}`
    );
  }

  if (checkout.ok) {
    redirect(checkout.url);
  }
  redirect(
    `/reservas/${reservaId}?err=${encodeURIComponent(checkout.error)}`
  );
}

export async function editarReservaPendiente(reservaId: string): Promise<void> {
  const ctx = await getReservaParticipante(reservaId);
  if (!ctx) return;

  const { reserva, user, supabase } = ctx;
  if (reserva.cliente_id !== user.id) return;
  if (reserva.estado !== "pendiente_pago") return;

  const rutaId = reserva.ruta_conductor_id;
  const filas = await pendientesDelMismoViaje(supabase, user.id, reserva);

  let bulto_descripcion = "";
  let bulto_medidas = "";
  let plazas = "";
  for (const fila of filas) {
    if (esReservaDePlazas(fila)) {
      plazas = String(fila.cantidad > 0 ? fila.cantidad : "");
    } else {
      bulto_descripcion = separarHoraOculta(fila.bulto_descripcion ?? "").texto;
      bulto_medidas = fila.bulto_medidas ?? "";
    }
  }

  await supabase
    .from("reservas")
    .update({ estado: "cancelado" })
    .in(
      "id",
      filas.map((fila) => fila.id)
    );

  const { liberarDescuentoPrimerViajeSiNoPago } = await import(
    "@/lib/descuentos/aplicar-primer-viaje"
  );
  await liberarDescuentoPrimerViajeSiNoPago(
    user.id,
    filas.map((fila) => fila.id)
  );
  const { devolverDescuentoBonoSiNoPago } = await import("@/lib/bono-descuento");
  await devolverDescuentoBonoSiNoPago(
    user.id,
    filas.map((fila) => fila.id)
  );

  if (rutaId) {
    await sincronizarOcupacionRuta(supabase, rutaId);
  }

  if (!rutaId) {
    revalidatePath("/cuenta/viajes");
    redirect("/cuenta/viajes");
  }

  const jar = await cookies();
  jar.set(
    EDITAR_RESERVA_COOKIE,
    JSON.stringify({
      rutaId,
      bulto_descripcion,
      bulto_medidas,
      plazas,
    }),
    { httpOnly: true, maxAge: 600, path: "/", sameSite: "lax" }
  );
  revalidatePath(`/rutas/${rutaId}`);
  revalidatePath("/cuenta/viajes");
  redirect(`/rutas/${rutaId}`);
}

export async function cancelarReservaPendiente(reservaId: string): Promise<void> {
  const ctx = await getReservaParticipante(reservaId);
  if (!ctx) return;

  const { reserva, user, supabase } = ctx;
  if (reserva.cliente_id !== user.id) return;

  if (reserva.estado === "pendiente_pago") {
    const filas = await pendientesDelMismoViaje(supabase, user.id, reserva);
    await supabase
      .from("reservas")
      .update({ estado: "cancelado" })
      .in(
        "id",
        filas.map((fila) => fila.id)
      );

    const { liberarDescuentoPrimerViajeSiNoPago } = await import(
      "@/lib/descuentos/aplicar-primer-viaje"
    );
    await liberarDescuentoPrimerViajeSiNoPago(
      user.id,
      filas.map((fila) => fila.id)
    );
    const { devolverDescuentoBonoSiNoPago } = await import("@/lib/bono-descuento");
    await devolverDescuentoBonoSiNoPago(
      user.id,
      filas.map((fila) => fila.id)
    );

    // Si era un bulto aceptado sin pagar: restaura la necesidad original y la propuesta.
    if (reserva.anuncio_bulto_id) {
      const { data: otras } = await supabase
        .from("reservas")
        .select("id")
        .eq("anuncio_bulto_id", reserva.anuncio_bulto_id)
        .in("estado", ESTADOS_RESERVA_OCUPAN)
        .limit(1);
      if ((otras ?? []).length === 0) {
        let tipoRestaurar: AnuncioBulto["tipo_solicitud"] | undefined;
        if (reserva.oferta_precio_id) {
          const { data: oferta } = await supabase
            .from("ofertas_precio")
            .select("desglose")
            .eq("id", reserva.oferta_precio_id)
            .maybeSingle();
          const { data: bultoActual } = await supabase
            .from("anuncios_bultos")
            .select("tipo_solicitud")
            .eq("id", reserva.anuncio_bulto_id)
            .maybeSingle();
          const fallback = isTipoSolicitud(bultoActual?.tipo_solicitud ?? "")
            ? (bultoActual!.tipo_solicitud as AnuncioBulto["tipo_solicitud"])
            : "solo_bulto";
          tipoRestaurar = tipoSolicitudDesdeDesglose(
            (oferta as OfertaPrecio | null)?.desglose,
            fallback
          );
        }
        await supabase
          .from("anuncios_bultos")
          .update({
            estado: "activo",
            ...(tipoRestaurar ? { tipo_solicitud: tipoRestaurar } : {}),
          })
          .eq("id", reserva.anuncio_bulto_id);
      }
      if (reserva.oferta_precio_id) {
        await supabase
          .from("ofertas_precio")
          .update({ estado: "pendiente" })
          .eq("id", reserva.oferta_precio_id)
          .eq("estado", "aceptada");
      }
      revalidatePath(`/bultos/${reserva.anuncio_bulto_id}`);
      revalidatePath("/bultos");
    }

    revalidatePath(`/reservas/${reservaId}`);
    revalidatePath("/cuenta/viajes");
    if (reserva.ruta_conductor_id) {
      await sincronizarOcupacionRuta(supabase, reserva.ruta_conductor_id);
      revalidatePath(`/rutas/${reserva.ruta_conductor_id}`);
    }
    return;
  }
}

async function msSalidaDeReserva(
  supabase: Awaited<ReturnType<typeof createClient>>,
  reserva: Reserva
): Promise<number> {
  let salida = reserva.fecha_llegada_prevista;
  if (reserva.ruta_conductor_id) {
    const { data } = await supabase
      .from("rutas_conductores")
      .select("fecha_llegada_prevista")
      .eq("id", reserva.ruta_conductor_id)
      .maybeSingle();
    if (data?.fecha_llegada_prevista) salida = String(data.fecha_llegada_prevista);
  }
  return new Date(salida).getTime();
}

export async function marcarEnTransito(reservaId: string): Promise<void> {
  const ctx = await getReservaParticipante(reservaId);
  if (!ctx) return;

  const { reserva, user, supabase } = ctx;
  if (reserva.transportista_id !== user.id) return;
  const salida = await msSalidaDeReserva(supabase, reserva);
  if (
    Number.isFinite(salida) &&
    Date.now() < salida - HORAS_ANTES_EN_CAMINO * 60 * 60 * 1000
  ) {
    return;
  }

  const filas = await reservasMismoViaje(supabase, reserva);
  const ids = filas
    .filter((fila) => fila.estado === "confirmada")
    .map((fila) => fila.id);
  if (ids.length === 0) return;

  await supabase
    .from("reservas")
    .update({
      estado: "en_transito",
      en_transito_en: new Date().toISOString(),
    })
    .in("id", ids)
    .eq("transportista_id", user.id);

  const principal =
    filas.find((item) => item.tipo === "ruta_directa") ?? reserva;
  await crearNotificacion(supabase, {
    user_id: reserva.cliente_id,
    tipo: "reserva_actualizada",
    titulo: "El conductor ya ha salido",
    mensaje:
      "Ha marcado que ya va de camino. Entra en la reserva para verlo.",
    enlace: `/reservas/${principal.id}`,
  });

  for (const id of ids) {
    revalidatePath(`/reservas/${id}`);
  }
  revalidatePath("/cuenta/viajes");
}

export async function marcarEntregado(reservaId: string): Promise<void> {
  const ctx = await getReservaParticipante(reservaId);
  if (!ctx) return;

  const { reserva, user, supabase } = ctx;
  if (reserva.transportista_id !== user.id) return;
  const salida = await msSalidaDeReserva(supabase, reserva);
  if (Number.isFinite(salida) && Date.now() < salida) return;

  const filas = await reservasMismoViaje(supabase, reserva);
  const ids = filas
    .filter((fila) => ["confirmada", "en_transito"].includes(fila.estado))
    .map((fila) => fila.id);
  if (ids.length === 0) return;

  const plazo = plazoReclamacionDesdeLlegada(reserva.fecha_llegada_prevista);
  await supabase
    .from("reservas")
    .update({
      estado: "entregado",
      entregada_en: new Date().toISOString(),
      entregada_auto: false,
      plazo_reclamacion_hasta: plazo.toISOString(),
    })
    .in("id", ids)
    .eq("transportista_id", user.id);

  const principal =
    filas.find((item) => item.tipo === "ruta_directa") ?? reserva;
  await crearNotificacion(supabase, {
    user_id: reserva.cliente_id,
    tipo: "reserva_actualizada",
    titulo: "Porte entregado",
    mensaje: "El conductor ha marcado el porte como entregado.",
    enlace: `/reservas/${principal.id}`,
  });

  for (const id of ids) {
    revalidatePath(`/reservas/${id}`);
  }
  revalidatePath("/cuenta/viajes");
}

export async function toggleAceptacionAutomatica(activa: boolean) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "No autenticado." };

  const { error } = await supabase
    .from("profiles")
    .update({ aceptacion_automatica: activa })
    .eq("id", user.id);

  if (error) return { error: supabaseErrorMessage(error) };
  revalidatePath("/cuenta");
  return { ok: true };
}

export async function prepararReservaBulto(ofertaId: string) {
  // Los anuncios de «necesito ir» ya no se aceptan ni se pagan.
  if (ofertaId) {
    return {
      error:
        "Este anuncio ya no se puede aceptar. Busca un viaje publicado por un conductor y reserva ahí.",
    };
  }
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Debes iniciar sesión." };

  const { data: oferta } = await supabase
    .from("ofertas_precio")
    .select("*")
    .eq("id", ofertaId)
    .single();

  if (!oferta) {
    return { error: "Propuesta no encontrada." };
  }
  if (oferta.estado !== "pendiente") {
    return {
      error: "Esta propuesta ya no está disponible. Recarga la página.",
    };
  }

  const { data: bulto } = await supabase
    .from("anuncios_bultos")
    .select("*")
    .eq("id", oferta.anuncio_bulto_id)
    .single();

  if (!bulto || bulto.user_id !== user.id) {
    return { error: "No autorizado." };
  }

  const faltaIdentidad = await errorSiFaltaIdentidadParaPagar(supabase, user.id);
  if (faltaIdentidad) return { error: faltaIdentidad };

  const desglose = (oferta.desglose ?? null) as OfertaDesglose | null;
  const plazasOfrecidas = Math.max(
    0,
    Number(desglose?.plazas_ofrecidas ?? desglose?.num_plazas) || 0
  );
  const conBulto =
    desglose == null
      ? true
      : desglose.precio_neto_bulto != null &&
        Number(desglose.precio_neto_bulto) > 0;
  const llegada = fechaLlegadaDesdeBulto(bulto as AnuncioBulto);
  const desc = conBulto ? separarHoraOculta(bulto.descripcion).texto : null;
  const medidas = conBulto ? separarHoraOculta(bulto.medidas).texto : null;

  // Precios y cupo los fija la BD (SQL 087). Nadie inventa el importe desde el navegador.
  const { data: reservaIdRaw, error } = await supabase.rpc(
    "reservar_bulto_oferta_atomica",
    {
      p_oferta_id: ofertaId,
      p_fecha_llegada: llegada,
      p_bulto_descripcion: desc,
      p_bulto_medidas: medidas,
      p_cantidad: plazasOfrecidas,
    }
  );

  if (error || !reservaIdRaw) {
    const msg = error?.message ?? "";
    if (/ya no está disponible|No autorizado|Precio de propuesta/i.test(msg)) {
      return { error: msg.replace(/^.*?:\s*/, "") || msg };
    }
    if (/Could not find the function|reservar_bulto_oferta_atomica/i.test(msg)) {
      return {
        error:
          "Falta aplicar el SQL 087 en Supabase (reservas baratas). Sin eso no se puede aceptar la propuesta con seguridad.",
      };
    }
    return { error: supabaseErrorMessage(error) };
  }

  const reserva = { id: String(reservaIdRaw) };

  await supabase
    .from("reservas")
    .update({
      ...datosCaeAlCrearReserva({
        origen: bulto.origen,
        destino: bulto.destino,
        clienteId: user.id,
        numPasajeros: plazasOfrecidas,
      }),
    })
    .eq("id", reserva.id)
    .eq("cliente_id", user.id)
    .eq("estado", "pendiente_pago");
  // Si Jose lleva bulto + 1 de 2, el anuncio sigue en búsqueda como «1 plaza».
  // Solo se oculta (reservado) cuando ya no queda necesidad.
  const tipoActual = isTipoSolicitud(bulto.tipo_solicitud)
    ? bulto.tipo_solicitud
    : "solo_bulto";
  const resto = necesidadRestanteTrasOferta(
    tipoActual,
    (oferta as OfertaPrecio).desglose
  );
  const quedaSoloPlaza =
    !!resto.tipoRestante && !incluyeBulto(resto.tipoRestante);
  if (resto.cubreTodo || !resto.tipoRestante || quedaSoloPlaza) {
    await supabase
      .from("anuncios_bultos")
      .update({ estado: "reservado" })
      .eq("id", oferta.anuncio_bulto_id)
      .eq("user_id", user.id);
    if (quedaSoloPlaza && bulto.fecha_limite) {
      await supabase.from("alertas_viaje").insert({
        user_id: bulto.user_id,
        origen: bulto.origen,
        destino: bulto.destino,
        fecha: String(bulto.fecha_limite).slice(0, 10),
      });
    }
  } else {
    await supabase
      .from("anuncios_bultos")
      .update({
        estado: "activo",
        tipo_solicitud: resto.tipoRestante,
      })
      .eq("id", oferta.anuncio_bulto_id)
      .eq("user_id", user.id);
  }

  const checkout = await createTripCheckoutSession(reserva.id);
  if (!checkout.ok) {
    return {
      error: `${checkout.error} La reserva está creada: ve a Cuenta → Mis viajes o a /reservas/${reserva.id} para completar el pago.`,
      reservaId: reserva.id,
    };
  }

  revalidatePath(`/bultos/${oferta.anuncio_bulto_id}`);
  revalidatePath("/bultos");
  return { checkoutUrl: checkout.url, reservaId: reserva.id };
}

export async function solicitarReservaCapacidad(
  formData: FormData,
  opts?: { conPago?: boolean }
) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { error: "Debes iniciar sesión para reservar." };

  const ofertaId = String(formData.get("oferta_id"));
  const cantidadRaw = Number(formData.get("cantidad") ?? 0);
  const cantidad =
    Number.isInteger(cantidadRaw) && cantidadRaw >= 1 ? cantidadRaw : 0;

  const descripcion = String(formData.get("bulto_descripcion") ?? "").trim();
  const medidas = String(formData.get("bulto_medidas") ?? "").trim();

  const { data: oferta } = await supabase
    .from("ofertas_capacidad")
    .select("*")
    .eq("id", ofertaId)
    .single();

  if (!oferta || oferta.estado !== "disponible") {
    return { error: "Esta oferta ya no está disponible." };
  }

  const { data: rutaRow } = await supabase
    .from("rutas_conductores")
    .select(
      "id, user_id, estado, fecha_salida, fecha_llegada_prevista, origen, destino, en_ciudad"
    )
    .eq("id", oferta.ruta_conductor_id)
    .single();

  if (!rutaRow) {
    return { error: "Viaje no encontrado." };
  }

  const ruta = rutaRow;

  if (ruta.estado !== "activa" && ruta.estado !== "reservada") {
    return { error: "Este viaje no acepta reservas extra ahora." };
  }

  if (
    salidaYaPasada(
      String(ruta.fecha_llegada_prevista || ruta.fecha_salida || "")
    )
  ) {
    return { error: "Este viaje ya ha salido. No se puede reservar." };
  }

  if (oferta.tipo === "bulto" && ruta.estado !== "reservada") {
    return { error: "Los bultos extra solo están disponibles tras reservar el viaje principal." };
  }

  if (oferta.tipo === "sobre" && oferta.estado !== "disponible") {
    return { error: "Este viaje no ofrece sobre o cajita muy pequeña." };
  }

  if (ruta.user_id === user.id) {
    return { error: "No puedes reservar tu propio viaje." };
  }

  if (oferta.tipo === "asiento" && cantidad < 1) {
    return { error: "Elige cuántas plazas quieres." };
  }

  let porte: Awaited<ReturnType<typeof leerDeclaracionPorteReserva>> | null =
    null;
  if (oferta.tipo === "bulto" || oferta.tipo === "sobre") {
    if (cantidad !== 1) {
      return {
        error:
          oferta.tipo === "sobre"
            ? "Solo puedes reservar un sobre o cajita cada vez."
            : "Solo puedes reservar un bulto por oferta.",
      };
    }
    porte = await leerDeclaracionPorteReserva(supabase, user.id, formData);
    if ("error" in porte) return { error: porte.error };
  }

  if (opts?.conPago !== false) {
    const faltaIdentidad = await errorSiFaltaIdentidadParaPagar(
      supabase,
      user.id
    );
    if (faltaIdentidad) return { error: faltaIdentidad };
  }

  const precioNetoUnit = Number(oferta.precio_neto);
  const precioTotalUnit = Number(oferta.precio_publicado);
  const precioNeto = precioNetoUnit * cantidad;
  const precioTotal = precioTotalUnit * cantidad;
  const tramoCapacidad = await leerTramoDelFormulario(supabase, ruta, formData, {
    obligatorio: true,
  });
  if ("error" in tramoCapacidad) return { error: tramoCapacidad.error };
  const esTramo = tramoCapacidad.es_tramo;
  const pideRebajaMarcado = marcoPideRebaja(formData.get("pide_rebaja"));
  const pideRebaja =
    pideRebajaMarcado &&
    (oferta.tipo === "bulto" || oferta.tipo === "sobre" || esTramo);
  if (pideRebaja && !cabeRebaja(ruta.fecha_llegada_prevista)) {
    return {
      error: "La rebaja solo se puede solicitar hasta 48 horas antes del viaje.",
    };
  }

  const bultoDescripcion =
    oferta.tipo === "sobre"
      ? descripcion.trim() || "Sobre o cajita muy pequeña"
      : oferta.tipo === "bulto"
        ? textoDescripcionBulto(descripcion)
        : `Plaza${cantidad > 1 ? "s" : ""} de acompañante (×${cantidad})`;

  // Reserva atómica en BD (bloquea la oferta): evita dos pagos por la misma plaza.
  const { data: reservaIdRaw, error } = await supabase.rpc(
    "reservar_capacidad_atomica",
    {
      p_oferta_id: ofertaId,
      p_cliente_id: user.id,
      p_cantidad: cantidad,
      p_precio_neto: precioNeto,
      p_precio_total: precioTotal,
      p_comision: precioTotal - precioNeto,
      p_fecha_llegada: ruta.fecha_llegada_prevista,
      p_bulto_descripcion: bultoDescripcion,
      p_bulto_medidas:
        oferta.tipo === "bulto" || oferta.tipo === "sobre"
          ? medidas || null
          : null,
      p_es_tramo: Boolean(esTramo),
      p_tramo_origen: tramoCapacidad.tramo_origen ?? null,
      p_tramo_destino: tramoCapacidad.tramo_destino ?? null,
      p_pide_rebaja: Boolean(pideRebaja),
    }
  );

  if (error || !reservaIdRaw) {
    const msg = error?.message ?? "";
    if (faltaColumnaRebaja(msg)) {
      return {
        error:
          "La rebaja todavía no se puede pedir. Reserva otra vez sin marcarla.",
      };
    }
    if (/plazas disponibles|bulto ya no|cantidad invalida|no acepta|propio viaje/i.test(msg)) {
      return { error: msg.replace(/^.*?:\s*/, "") || msg };
    }
    if (/Could not find the function|reservar_capacidad_atomica/i.test(msg)) {
      return {
        error:
          "Falta aplicar el SQL 083 en Supabase (reservar plazas). Sin eso no se puede reservar plaza con seguridad.",
      };
    }
    return { error: supabaseErrorMessage(error) };
  }

  const reserva = { id: String(reservaIdRaw) };

  const extras = {
    ...(porte ?? {}),
    ...datosCaeAlCrearReserva({
      origen: ruta.origen,
      destino: ruta.destino,
      clienteId: user.id,
      numPasajeros: oferta.tipo === "asiento" ? cantidad : 0,
    }),
  };
  if (Object.keys(extras).length > 0) {
    await supabase.from("reservas").update(extras).eq("id", reserva.id);
  }

  if (oferta.tipo === "asiento") {
    await guardarBonoDeReserva(reserva.id);
  }

  if (opts?.conPago === false) {
    revalidatePath(`/rutas/${ruta.id}`);
    return { reservaId: reserva.id };
  }

  const checkout = await createTripCheckoutSession(reserva.id);
  if (!checkout.ok) {
    return { error: checkout.error, reservaId: reserva.id };
  }

  return { checkoutUrl: checkout.url, reservaId: reserva.id };
}
