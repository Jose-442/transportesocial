"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { supabaseErrorMessage } from "@/lib/supabase/errors";
import { columnasCoordenadas } from "@/lib/cae-reserva";
import { ciudadUrbana, zonaDeCiudad } from "@/lib/ciudad/zonas-burgos";
import { combineDateAndTime } from "@/lib/datetime-form";
import { combinarEspacio, ESPACIO_OPCIONES, ESPACIO_SIN_BULTO } from "@/lib/espacio-opciones";
import {
  identidadListaParaPagar,
  MENSAJE_IDENTIDAD_PARA_PUBLICAR,
} from "@/lib/identidad-pago";
import {
  errorSobreSinPrecio,
  leerSobreDelFormulario,
} from "@/lib/sobre";
import { guardarOfertaSobre } from "@/lib/capacidad/guardar-sobre";
import {
  MENSAJE_PRECIO_ENTERO,
  mensajePrecioPorDebajo,
  precioEntero,
  precioMinimoDesdeMetros,
  precioVisiblePorDebajo,
} from "@/lib/precio-minimo";
import {
  errorSiPrecioBultoFueraDeRango,
  espacioTamanoParaGuardar,
  KM_REFERENCIA_CIUDAD,
  tamanosPermitidosParaVehiculo,
} from "@/lib/precio-bulto-limites";
import {
  construirPreciosBulto,
  precioMinimoNeto,
  precioMinimoPublicado,
  tamanoMaximoOfrecido,
} from "@/lib/precios-bulto";
import { calcPrecioConComision } from "@/lib/pricing";
import { getOrCreateProfile } from "@/lib/profile";
import {
  parseTipoOfertaRuta,
  tipoOfertaLlevaBulto,
  tipoOfertaLlevaPasajeros,
} from "@/lib/ruta-oferta";
import {
  ERROR_VEHICULO_INCOMPLETO,
  PLAZAS_TOPE_BASE_DATOS,
  perfilVehiculoIncompleto,
} from "@/lib/vehiculo";
import { errorOfertaSegunVehiculo } from "@/lib/vehiculo-oferta";
import {
  assertCanPublish,
  consumePublicationCredit,
  shouldConsumePublicationCredit,
} from "@/actions/publication-fee";
import {
  declaracionConductorAceptada,
  MENSAJE_DECLARACION_CONDUCTOR,
} from "@/lib/declaracion-conductor";

export async function crearRutaCiudad(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { error: "Debes iniciar sesión para publicar." };

  if (!declaracionConductorAceptada(formData.get("declaracion_conductor"))) {
    return { error: MENSAJE_DECLARACION_CONDUCTOR };
  }

  const profileResult = await getOrCreateProfile(supabase, user);
  if (profileResult.error || !profileResult.profile) {
    return { error: profileResult.error ?? "Perfil no encontrado." };
  }
  const profile = profileResult.profile;

  const access = await assertCanPublish(profile, user.id, "/ciudad/nueva");
  if (access.error) return { error: access.error };

  const identidad = identidadListaParaPagar(
    profile,
    MENSAJE_IDENTIDAD_PARA_PUBLICAR
  );
  if (!identidad.ok) return { error: identidad.error };

  if (perfilVehiculoIncompleto(profile)) {
    return { error: ERROR_VEHICULO_INCOMPLETO };
  }

  const ciudad = ciudadUrbana(String(formData.get("ciudad") ?? ""));
  if (!ciudad) return { error: "Esa ciudad todavía no tiene trayectos urbanos." };

  const desde = zonaDeCiudad(ciudad, String(formData.get("desde") ?? ""));
  const hasta = zonaDeCiudad(ciudad, String(formData.get("hasta") ?? ""));
  if (!desde || !hasta) {
    return { error: "Elige el barrio o polígono de salida y el de llegada." };
  }

  const fechaSalida = String(formData.get("fecha_salida") ?? "").trim();
  const horaSalida = String(formData.get("hora_salida") ?? "").trim();
  const fechaLlegada = combineDateAndTime(fechaSalida, horaSalida);
  if (!fechaLlegada) return { error: "Indica el día y la hora de salida." };
  if (new Date(fechaLlegada).getTime() <= Date.now()) {
    return { error: "Elige una fecha y hora que aún no hayan pasado." };
  }

  const tipoOferta = parseTipoOfertaRuta(formData.get("tipo_oferta"));
  const sobre = leerSobreDelFormulario(formData);
  const errorSobre = errorSobreSinPrecio(sobre);
  if (errorSobre) return { error: errorSobre };
  if (!tipoOferta && !sobre.activo) {
    return { error: "Marca si ofreces bulto, pasajeros o las dos cosas." };
  }
  const conBulto = tipoOfertaLlevaBulto(tipoOferta);
  const conPasajeros = tipoOfertaLlevaPasajeros(tipoOferta);
  const plazasPrevias = Number(
    String(formData.get("plazas_acompanante") ?? "").trim()
  );
  const corteVehiculo = errorOfertaSegunVehiculo({
    tipoVehiculo: profile.vehiculo_tipo,
    enCiudad: true,
    conPasajeros,
    plazas: Number.isInteger(plazasPrevias) ? plazasPrevias : 0,
    tamanosBulto: conBulto
      ? [
          espacioTamanoParaGuardar(
            profile.vehiculo_tipo,
            String(formData.get("espacio_tamano") ?? "").trim()
          ),
        ]
      : [],
  });
  if (corteVehiculo) return { error: corteVehiculo };

  const kmCiudad = KM_REFERENCIA_CIUDAD;
  const minimoVisibleCiudad = precioMinimoDesdeMetros(kmCiudad * 1000);

  let espacioDisponible = ESPACIO_SIN_BULTO;
  let precioNeto = 0;
  let precioPublicado = 0;
  let preciosBultoJson: ReturnType<typeof construirPreciosBulto> | null = null;
  if (conBulto) {
    const espacioTamanoBulto = espacioTamanoParaGuardar(
      profile.vehiculo_tipo,
      String(formData.get("espacio_tamano") ?? "").trim()
    );
    if (!ESPACIO_OPCIONES.includes(espacioTamanoBulto as (typeof ESPACIO_OPCIONES)[number])) {
      return { error: "Selecciona el espacio del que dispones." };
    }
    const permitidos = tamanosPermitidosParaVehiculo(profile.vehiculo_tipo);
    if (
      !permitidos.includes(
        espacioTamanoBulto as (typeof permitidos)[number]
      )
    ) {
      return {
        error: "Con tu tipo de vehículo no puedes ofrecer ese tamaño de bulto.",
      };
    }

    const pares: { tamano: string; neto: number }[] = [];
    const precioPrincipal = precioEntero(formData.get("precio_neto"));
    if (precioPrincipal == null) {
      return { error: MENSAJE_PRECIO_ENTERO };
    }
    pares.push({ tamano: espacioTamanoBulto, neto: precioPrincipal });

    const extraRaw = String(formData.get("precios_bulto_json") ?? "").trim();
    if (extraRaw) {
      try {
        const parsed = JSON.parse(extraRaw) as { tamano?: string; neto?: number }[];
        if (Array.isArray(parsed)) {
          for (const row of parsed) {
            const tam = String(row.tamano ?? "").trim();
            const neto = precioEntero(row.neto);
            if (!tam || neto == null) continue;
            if (tam === espacioTamanoBulto) continue;
            if (
              !permitidos.includes(tam as (typeof permitidos)[number])
            ) {
              return {
                error: `Con tu tipo de vehículo no puedes ofrecer ${tam}.`,
              };
            }
            pares.push({ tamano: tam, neto });
          }
        }
      } catch {
        return { error: "Revisa los precios de los tamaños de bulto." };
      }
    }

    preciosBultoJson = construirPreciosBulto(pares);
    if (preciosBultoJson.length === 0) {
      return { error: MENSAJE_PRECIO_ENTERO };
    }
    const maxTam = tamanoMaximoOfrecido(preciosBultoJson);
    const minNeto = precioMinimoNeto(preciosBultoJson);
    const minPub = precioMinimoPublicado(preciosBultoJson);
    if (!maxTam || minNeto == null || minPub == null) {
      return { error: MENSAJE_PRECIO_ENTERO };
    }
    for (const fila of preciosBultoJson) {
      const fuera = errorSiPrecioBultoFueraDeRango({
        tamano: fila.tamano,
        km: kmCiudad,
        precioVisible: fila.publicado,
        tipoVehiculo: profile.vehiculo_tipo,
      });
      if (fuera) return { error: `${fila.tamano}: ${fuera}` };
    }
    precioNeto = minNeto;
    precioPublicado = minPub;
    espacioDisponible = combinarEspacio(maxTam);
  }

  const plazasRaw = String(formData.get("plazas_acompanante") ?? "").trim();
  const plazasAcompanante = Number(plazasRaw);
  if (conPasajeros) {
    if (
      !Number.isInteger(plazasAcompanante) ||
      plazasAcompanante < 1 ||
      plazasAcompanante > PLAZAS_TOPE_BASE_DATOS
    ) {
      return { error: "Marca cuántas plazas ofreces." };
    }
  }

  let precioNetoPlaza = 0;
  let precioPublicadoPlaza = 0;
  if (conPasajeros) {
    const precioPlaza = precioEntero(formData.get("precio_neto_plaza"));
    if (precioPlaza == null) return { error: MENSAJE_PRECIO_ENTERO };
    precioNetoPlaza = precioPlaza;
    precioPublicadoPlaza = calcPrecioConComision(precioNetoPlaza);
    if (
      precioVisiblePorDebajo(precioPublicadoPlaza, minimoVisibleCiudad)
    ) {
      return { error: mensajePrecioPorDebajo(minimoVisibleCiudad) };
    }
  }

  if (!conBulto && conPasajeros) {
    precioNeto = precioNetoPlaza;
    precioPublicado = precioPublicadoPlaza;
  }
  if (!conBulto && !conPasajeros && sobre.neto != null && sobre.publicado != null) {
    precioNeto = sobre.neto;
    precioPublicado = sobre.publicado;
  }
  if (
    sobre.activo &&
    sobre.publicado != null &&
    precioVisiblePorDebajo(sobre.publicado, minimoVisibleCiudad)
  ) {
    return { error: mensajePrecioPorDebajo(minimoVisibleCiudad) };
  }

  const mascotasRaw = String(formData.get("acepta_mascotas") ?? "").trim();
  if (mascotasRaw !== "si" && mascotasRaw !== "no") {
    return { error: "Indica si aceptas mascotas en este viaje." };
  }

  const { data, error } = await supabase
    .from("rutas_conductores")
    .insert({
      user_id: user.id,
      origen: ciudad.etiqueta,
      destino: ciudad.etiqueta,
      ...columnasCoordenadas(ciudad.etiqueta, ciudad.etiqueta),
      fecha_salida: fechaSalida,
      fecha_llegada_prevista: fechaLlegada,
      espacio_disponible: espacioDisponible,
      precio_neto: precioNeto,
      precio_publicado: precioPublicado,
      ...(preciosBultoJson ? { precios_bulto: preciosBultoJson } : {}),
      acepta_mascotas: mascotasRaw === "si",
      en_ciudad: true,
      barrio_origen: desde.nombre,
      barrio_destino: hasta.nombre,
    })
    .select("id")
    .single();

  if (error) return { error: supabaseErrorMessage(error) };

  if (conPasajeros) {
    const { error: ofertaError } = await supabase.from("ofertas_capacidad").insert({
      ruta_conductor_id: data.id,
      tipo: "asiento",
      plazas_totales: plazasAcompanante,
      plazas_ocupadas: 0,
      precio_neto: precioNetoPlaza,
      precio_publicado: precioPublicadoPlaza,
      estado: "disponible",
    });
    if (ofertaError) {
      await supabase.from("rutas_conductores").delete().eq("id", data.id);
      return { error: supabaseErrorMessage(ofertaError) };
    }
  }

  if (sobre.activo) {
    const guardadoSobre = await guardarOfertaSobre(supabase, data.id, sobre);
    if (guardadoSobre.error) {
      await supabase.from("rutas_conductores").delete().eq("id", data.id);
      return { error: guardadoSobre.error };
    }
  }

  if (await shouldConsumePublicationCredit(user.id, profile)) {
    await consumePublicationCredit(user.id, "/ciudad/nueva", "ruta_id", data.id);
  }

  revalidatePath("/ciudad");
  revalidatePath("/cuenta");
  return { id: data.id };
}
