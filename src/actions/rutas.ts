"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { supabaseErrorMessage } from "@/lib/supabase/errors";
import { combinarEspacio, ESPACIO_OPCIONES, ESPACIO_SIN_BULTO } from "@/lib/espacio-opciones";
import { formatCiudad } from "@/lib/format-ciudad";
import { etiquetaMunicipio, resolverMunicipioFormulario } from "@/lib/municipios-espana";
import { columnasCoordenadas } from "@/lib/cae-reserva";
import { calcPrecioConComision } from "@/lib/pricing";
import { MENSAJE_PRECIO_ENTERO, precioEntero } from "@/lib/precio-minimo";
import { errorSiPrecioBajoMinimo, kmPorCarretera } from "@/lib/km-carretera";
import {
  errorSobreSinPrecio,
  leerSobreDelFormulario,
} from "@/lib/sobre";
import { guardarOfertaSobre } from "@/lib/capacidad/guardar-sobre";
import {
  errorSiPrecioBultoFueraDeRango,
  espacioTamanoParaGuardar,
} from "@/lib/precio-bulto-limites";
import {
  construirPreciosBulto,
  precioMinimoNeto,
  precioMinimoPublicado,
  tamanoMaximoOfrecido,
} from "@/lib/precios-bulto";
import { getOrCreateProfile } from "@/lib/profile";
import {
  identidadListaParaPagar,
  MENSAJE_IDENTIDAD_PARA_PUBLICAR,
} from "@/lib/identidad-pago";
import {
  ERROR_VEHICULO_INCOMPLETO,
  PLAZAS_TOPE_BASE_DATOS,
  perfilVehiculoIncompleto,
} from "@/lib/vehiculo";
import { errorOfertaSegunVehiculo } from "@/lib/vehiculo-oferta";
import {
  parseTipoOfertaRuta,
  tipoOfertaLlevaBulto,
  tipoOfertaLlevaPasajeros,
} from "@/lib/ruta-oferta";
import {
  assertCanPublish,
  consumePublicationCredit,
  shouldConsumePublicationCredit,
} from "@/actions/publication-fee";
import { avisarAlertasDeRuta } from "@/lib/alertas-viaje-avisar";
import { horaEnMadrid } from "@/lib/datetime-form";
import {
  parseParadasJson,
  prepararParadasParaGuardar,
} from "@/lib/rutas/paradas";
import {
  declaracionConductorAceptada,
  MENSAJE_DECLARACION_CONDUCTOR,
} from "@/lib/declaracion-conductor";
async function rollbackRutaTrasFallo(
  supabase: Awaited<ReturnType<typeof createClient>>,
  rutaId: string,
  motivo: string
): Promise<{ error: string }> {
  const { error: deleteError } = await supabase
    .from("rutas_conductores")
    .delete()
    .eq("id", rutaId);

  if (deleteError) {
    return {
      error: `${motivo} No se pudo deshacer el borrador de la ruta (${supabaseErrorMessage(deleteError)}).`,
    };
  }

  return { error: motivo };
}

export async function crearRuta(formData: FormData) {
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

  const access = await assertCanPublish(profile, user.id, "/rutas/nueva");
  if (access.error) return { error: access.error };

  const identidad = identidadListaParaPagar(
    profile,
    MENSAJE_IDENTIDAD_PARA_PUBLICAR
  );
  if (!identidad.ok) {
    return { error: identidad.error };
  }

  if (perfilVehiculoIncompleto(profile)) {
    return { error: ERROR_VEHICULO_INCOMPLETO };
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
    enCiudad: false,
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

  let espacioDisponible = ESPACIO_SIN_BULTO;
  let espacioTamanoBulto = "";
  let precioNeto = 0;
  let precioPublicado = 0;
  let preciosBultoJson: ReturnType<typeof construirPreciosBulto> | null = null;
  if (conBulto) {
    espacioTamanoBulto = espacioTamanoParaGuardar(
      profile.vehiculo_tipo,
      String(formData.get("espacio_tamano") ?? "").trim()
    );
    if (!ESPACIO_OPCIONES.includes(espacioTamanoBulto as (typeof ESPACIO_OPCIONES)[number])) {
      return { error: "Selecciona el espacio del que dispones." };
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
    espacioTamanoBulto = maxTam;
    precioNeto = minNeto;
    precioPublicado = minPub;
    espacioDisponible = combinarEspacio(
      maxTam,
      String(formData.get("espacio_detalle") ?? "")
    );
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
  } else if (plazasRaw !== "" && plazasRaw !== "0") {
    return { error: "Marca si ofreces plazas para pasajeros o solo bulto." };
  }

  let precioNetoPlaza = 0;
  let precioPublicadoPlaza = 0;
  if (conPasajeros) {
    const precioPlaza = precioEntero(formData.get("precio_neto_plaza"));
    if (precioPlaza == null) {
      return { error: MENSAJE_PRECIO_ENTERO };
    }
    precioNetoPlaza = precioPlaza;
    precioPublicadoPlaza = calcPrecioConComision(precioNetoPlaza);
  }

  if (!conBulto && conPasajeros) {
    precioNeto = precioNetoPlaza;
    precioPublicado = precioPublicadoPlaza;
  }
  if (!conBulto && !conPasajeros && sobre.neto != null && sobre.publicado != null) {
    precioNeto = sobre.neto;
    precioPublicado = sobre.publicado;
  }

  const mascotasRaw = String(formData.get("acepta_mascotas") ?? "").trim();
  if (mascotasRaw !== "si" && mascotasRaw !== "no") {
    return { error: "Indica si aceptas mascotas en este viaje." };
  }
  const aceptaMascotas = mascotasRaw === "si";

  const origenInput = formatCiudad(String(formData.get("origen")));
  const destinoInput = formatCiudad(String(formData.get("destino")));
  const origenResuelto = resolverMunicipioFormulario(origenInput, "salida");
  if (origenResuelto.error) return { error: origenResuelto.error };
  const destinoResuelto = resolverMunicipioFormulario(destinoInput, "destino", {
    incluirFrontera: true,
  });
  if (destinoResuelto.error) return { error: destinoResuelto.error };

  const origen = etiquetaMunicipio(origenResuelto.municipio!);
  const destino = etiquetaMunicipio(destinoResuelto.municipio!);
  const fechaSalida = String(formData.get("fecha_salida"));
  const fechaLlegada = String(formData.get("fecha_llegada_prevista"));
  const instanteSalida = new Date(fechaLlegada).getTime();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fechaSalida) || Number.isNaN(instanteSalida)) {
    return { error: "Indica el día y la hora de salida." };
  }
  if (instanteSalida <= Date.now()) {
    return { error: "Elige una fecha y hora que aún no hayan pasado." };
  }
  const horaSalidaForm =
    String(formData.get("hora_salida") ?? "").trim() ||
    horaEnMadrid(fechaLlegada);
  const paradasPrep = prepararParadasParaGuardar(
    parseParadasJson(formData.get("paradas")),
    {
      origen,
      destino,
      fechaSalida,
      horaSalida: horaSalidaForm,
    }
  );
  if (!paradasPrep.ok) return { error: paradasPrep.error };

  if (paradasPrep.paradas.length > 0) {
    const {
      avisoTiemposParadas,
      avisosHoraNoPosterior,
      avisosTiempoAprox,
      juntarAvisosParadas,
    } = await import("@/lib/rutas/tiempos-paradas");
    const paradasForm = parseParadasJson(formData.get("paradas"));
    const resultadoTiempo = await avisoTiemposParadas({
      origen,
      destino,
      fechaSalida,
      horaSalida: horaSalidaForm,
      paradas: paradasForm,
    });
    const avisosTiempo = juntarAvisosParadas(
      avisosHoraNoPosterior({
        origen,
        horaSalida: horaSalidaForm,
        paradas: paradasForm,
      }),
      resultadoTiempo.ok
        ? resultadoTiempo.avisos
        : avisosTiempoAprox({
            origen,
            horaSalida: horaSalidaForm,
            paradas: paradasForm,
          })
    );
    // Solo bloquea burradas; el aviso suave se confirma en el formulario.
    const duro = avisosTiempo.find((a) => a.nivel === "duro");
    if (duro) return { error: duro.aviso };
  }

  const usuarioId = user.id;
  async function viajesIgualesRecientes() {
    const { data: iguales } = await supabase
      .from("rutas_conductores")
      .select("id, created_at")
      .eq("user_id", usuarioId)
      .eq("origen", origen)
      .eq("destino", destino)
      .eq("fecha_salida", fechaSalida)
      .eq("fecha_llegada_prevista", fechaLlegada)
      .eq("estado", "activa")
      .order("created_at", { ascending: true })
      .order("id", { ascending: true });
    const ahora = Date.now();
    return (iguales ?? []).filter((viaje) => {
      const creado = new Date(viaje.created_at).getTime();
      return Number.isFinite(creado) && ahora - creado < 2 * 60 * 1000;
    });
  }

  const yaPublicado = await viajesIgualesRecientes();
  if (yaPublicado[0]) {
    revalidatePath("/rutas");
    return { id: yaPublicado[0].id };
  }

  const preciosVisiblesPlazas = conPasajeros ? [precioPublicadoPlaza] : [];
  if (preciosVisiblesPlazas.length > 0) {
    const minimoPlaza = await errorSiPrecioBajoMinimo({
      origen,
      destino,
      preciosVisibles: preciosVisiblesPlazas,
    });
    if (minimoPlaza) return { error: minimoPlaza };
  }

  if (conBulto && preciosBultoJson) {
    const rutaKm = await kmPorCarretera(origen, destino);
    if (!rutaKm.ok) return { error: rutaKm.error };
    for (const fila of preciosBultoJson) {
      const fuera = errorSiPrecioBultoFueraDeRango({
        tamano: fila.tamano,
        km: rutaKm.km,
        precioVisible: fila.publicado,
        tipoVehiculo: profile.vehiculo_tipo,
      });
      if (fuera) return { error: `${fila.tamano}: ${fuera}` };
    }
  }

  if (sobre.activo && sobre.publicado != null) {
    const minimoSobre = await errorSiPrecioBajoMinimo({
      origen,
      destino,
      preciosVisibles: [sobre.publicado],
    });
    if (minimoSobre) return { error: minimoSobre };
  }

  const { data, error } = await supabase
    .from("rutas_conductores")
    .insert({
      user_id: user.id,
      origen,
      destino,
      ...columnasCoordenadas(origen, destino),
      fecha_salida: fechaSalida,
      fecha_llegada_prevista: fechaLlegada,
      espacio_disponible: espacioDisponible,
      precio_neto: precioNeto,
      precio_publicado: precioPublicado,
      ...(preciosBultoJson ? { precios_bulto: preciosBultoJson } : {}),
      acepta_mascotas: aceptaMascotas,
    })
    .select("id")
    .single();

  if (error) return { error: supabaseErrorMessage(error) };

  const repetidos = await viajesIgualesRecientes();
  const primero = repetidos[0];
  if (primero && primero.id !== data.id) {
    await supabase.from("rutas_conductores").delete().eq("id", data.id);
    revalidatePath("/rutas");
    return { id: primero.id };
  }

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
      return rollbackRutaTrasFallo(
        supabase,
        data.id,
        supabaseErrorMessage(ofertaError)
      );
    }
  }

  if (sobre.activo) {
    const guardadoSobre = await guardarOfertaSobre(supabase, data.id, sobre);
    if (guardadoSobre.error) {
      return rollbackRutaTrasFallo(supabase, data.id, guardadoSobre.error);
    }
  }

  if (paradasPrep.paradas.length > 0) {
    const { error: paradasError } = await supabase.from("ruta_paradas").insert(
      paradasPrep.paradas.map((p) => ({
        ruta_conductor_id: data.id,
        orden: p.orden,
        municipio: p.municipio,
        hora_paso: p.hora_paso,
      }))
    );
    if (paradasError) {
      return rollbackRutaTrasFallo(
        supabase,
        data.id,
        supabaseErrorMessage(paradasError)
      );
    }
  }

  if (await shouldConsumePublicationCredit(user.id, profile)) {
    await consumePublicationCredit(user.id, "/rutas/nueva", "ruta_id", data.id);
  }

  try {
    await avisarAlertasDeRuta({
      id: data.id,
      user_id: user.id,
      origen: etiquetaMunicipio(origenResuelto.municipio!),
      destino: etiquetaMunicipio(destinoResuelto.municipio!),
      fecha_salida: String(formData.get("fecha_salida")),
    });
  } catch (err) {
    console.error("[alerta viaje]", err);
  }

  revalidatePath("/rutas");
  return { id: data.id };
}

const RESERVA_EN_CURSO_ESTADOS = [
  "pendiente_pago",
  "pendiente_aprobacion",
  "confirmada",
  "pagado_escrow",
  "en_transito",
  "entregado",
  "disputa",
] as const;

const ERROR_RESERVA_O_PROPUESTA_EN_CURSO =
  "No se puede cancelar: ya hay una reserva o propuesta en curso.";

export async function cancelarRutaPublicacion(
  rutaId: string
): Promise<{ error?: string; ok?: boolean }> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "No autenticado." };

  const { data: ruta } = await supabase
    .from("rutas_conductores")
    .select("id, user_id, estado")
    .eq("id", rutaId)
    .single();

  if (!ruta || ruta.user_id !== user.id) {
    return { error: "No autorizado." };
  }
  if (ruta.estado !== "activa") {
    return { error: "Solo puedes cancelar anuncios activos." };
  }

  const { count } = await supabase
    .from("reservas")
    .select("id", { count: "exact", head: true })
    .eq("ruta_conductor_id", rutaId)
    .in("estado", [...RESERVA_EN_CURSO_ESTADOS]);

  if ((count ?? 0) > 0) {
    return { error: ERROR_RESERVA_O_PROPUESTA_EN_CURSO };
  }

  const { error } = await supabase
    .from("rutas_conductores")
    .update({ estado: "cancelada", motivo_cancelacion: "conductor" })
    .eq("id", rutaId)
    .eq("user_id", user.id)
    .eq("estado", "activa");

  if (error) return { error: supabaseErrorMessage(error) };

  revalidatePath("/cuenta");
  revalidatePath("/rutas");
  revalidatePath(`/rutas/${rutaId}`);
  return { ok: true };
}

function mismosCentimos(a: number, b: number): boolean {
  return Math.round(a * 100) === Math.round(b * 100);
}

export async function actualizarRutaPublicada(
  rutaId: string,
  formData: FormData
): Promise<{ error?: string; ok?: boolean }> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "No autenticado." };

  const { data: ruta } = await supabase
    .from("rutas_conductores")
    .select(
      "id, user_id, estado, origen, destino, fecha_salida, fecha_llegada_prevista, en_ciudad"
    )
    .eq("id", rutaId)
    .single();

  if (!ruta || ruta.user_id !== user.id) {
    return { error: "No autorizado." };
  }
  if (ruta.estado !== "activa") {
    return { error: "Solo puedes cambiar anuncios activos." };
  }

  const { count } = await supabase
    .from("reservas")
    .select("id", { count: "exact", head: true })
    .eq("ruta_conductor_id", rutaId)
    .in("estado", [...RESERVA_EN_CURSO_ESTADOS]);

  if ((count ?? 0) > 0) {
    return {
      error: "No se puede cambiar: ya hay una reserva o propuesta en curso.",
    };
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

  const { data: perfilEditTipo } = await supabase
    .from("profiles")
    .select("vehiculo_tipo")
    .eq("id", user.id)
    .maybeSingle();
  const plazasEdit = Number(
    String(formData.get("plazas_acompanante") ?? "").trim()
  );
  const corteEdit = errorOfertaSegunVehiculo({
    tipoVehiculo: perfilEditTipo?.vehiculo_tipo,
    enCiudad: Boolean(ruta.en_ciudad),
    conPasajeros,
    plazas: Number.isInteger(plazasEdit) ? plazasEdit : 0,
    tamanosBulto: conBulto
      ? [
          espacioTamanoParaGuardar(
            perfilEditTipo?.vehiculo_tipo,
            String(formData.get("espacio_tamano") ?? "").trim()
          ),
        ]
      : [],
  });
  if (corteEdit) return { error: corteEdit };

  let espacioDisponible = ESPACIO_SIN_BULTO;
  let espacioTamanoBulto = "";
  let precioNeto = 0;
  let precioPublicado = 0;
  if (conBulto) {
    const precioBulto = precioEntero(formData.get("precio_neto"));
    if (precioBulto == null) {
      return { error: MENSAJE_PRECIO_ENTERO };
    }
    precioNeto = precioBulto;
    precioPublicado = calcPrecioConComision(precioNeto);

    espacioTamanoBulto = espacioTamanoParaGuardar(
      perfilEditTipo?.vehiculo_tipo,
      String(formData.get("espacio_tamano") ?? "").trim()
    );
    if (
      !ESPACIO_OPCIONES.includes(
        espacioTamanoBulto as (typeof ESPACIO_OPCIONES)[number]
      )
    ) {
      return { error: "Selecciona el espacio del que dispones." };
    }
    espacioDisponible = combinarEspacio(
      espacioTamanoBulto,
      String(formData.get("espacio_detalle") ?? "")
    );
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
    if (precioPlaza == null) {
      return { error: MENSAJE_PRECIO_ENTERO };
    }
    precioNetoPlaza = precioPlaza;
    precioPublicadoPlaza = calcPrecioConComision(precioNetoPlaza);
  }

  if (!conBulto && conPasajeros) {
    precioNeto = precioNetoPlaza;
    precioPublicado = precioPublicadoPlaza;
  }
  if (!conBulto && !conPasajeros && sobre.neto != null && sobre.publicado != null) {
    precioNeto = sobre.neto;
    precioPublicado = sobre.publicado;
  }

  const mascotasRaw = String(formData.get("acepta_mascotas") ?? "").trim();
  if (mascotasRaw !== "si" && mascotasRaw !== "no") {
    return { error: "Indica si aceptas mascotas en este viaje." };
  }
  const aceptaMascotas = mascotasRaw === "si";

  const origenInput = formatCiudad(String(formData.get("origen")));
  const destinoInput = formatCiudad(String(formData.get("destino")));
  const origenResuelto = resolverMunicipioFormulario(origenInput, "salida");
  if (origenResuelto.error) return { error: origenResuelto.error };
  const destinoResuelto = resolverMunicipioFormulario(destinoInput, "destino", {
    incluirFrontera: true,
  });
  if (destinoResuelto.error) return { error: destinoResuelto.error };

  const origen = etiquetaMunicipio(origenResuelto.municipio!);
  const destino = etiquetaMunicipio(destinoResuelto.municipio!);
  if (conPasajeros) {
    const minimoPlaza = await errorSiPrecioBajoMinimo({
      origen,
      destino,
      preciosVisibles: [precioPublicadoPlaza],
    });
    if (minimoPlaza) return { error: minimoPlaza };
  }
  if (conBulto) {
    const { data: perfilEdit } = await supabase
      .from("profiles")
      .select("vehiculo_tipo")
      .eq("id", user.id)
      .maybeSingle();
    const rutaKm = await kmPorCarretera(origen, destino);
    if (!rutaKm.ok) return { error: rutaKm.error };
    const fuera = errorSiPrecioBultoFueraDeRango({
      tamano: espacioTamanoBulto,
      km: rutaKm.km,
      precioVisible: precioPublicado,
      tipoVehiculo: perfilEdit?.vehiculo_tipo,
    });
    if (fuera) return { error: fuera };
  }

  if (sobre.activo && sobre.publicado != null) {
    const minimoSobre = await errorSiPrecioBajoMinimo({
      origen,
      destino,
      preciosVisibles: [sobre.publicado],
    });
    if (minimoSobre) return { error: minimoSobre };
  }

  const fechaSalida = String(formData.get("fecha_salida") ?? "").trim();
  const llegada = String(formData.get("fecha_llegada_prevista") ?? "").trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fechaSalida)) {
    return { error: "Indica el día de salida." };
  }
  const instante = new Date(llegada);
  if (Number.isNaN(instante.getTime())) {
    return { error: "Indica la hora de salida." };
  }
  if (instante.getTime() <= Date.now()) {
    return { error: "Elige una fecha y hora que aún no hayan pasado." };
  }

  const cambiaTrayecto =
    origen !== ruta.origen ||
    destino !== ruta.destino ||
    fechaSalida !== String(ruta.fecha_salida) ||
    instante.getTime() !== new Date(ruta.fecha_llegada_prevista).getTime();
  if (cambiaTrayecto) {
    const { count: numParadas } = await supabase
      .from("ruta_paradas")
      .select("id", { count: "exact", head: true })
      .eq("ruta_conductor_id", rutaId);
    if ((numParadas ?? 0) > 0) {
      return {
        error:
          "Este viaje tiene paradas. Para cambiar la salida, el destino, el día o la hora, cancélalo y publícalo de nuevo con las paradas nuevas.",
      };
    }
  }

  const { data: asientos } = await supabase
    .from("ofertas_capacidad")
    .select("id, plazas_totales, plazas_ocupadas, precio_neto")
    .eq("ruta_conductor_id", rutaId)
    .eq("tipo", "asiento");

  const filas = asientos ?? [];
  const hayQueTocarPlazas = !conPasajeros
    ? filas.length > 0
    : filas.length !== 1 ||
      Number(filas[0].plazas_totales) !== plazasAcompanante ||
      !mismosCentimos(Number(filas[0].precio_neto), precioNetoPlaza);

  if (hayQueTocarPlazas && filas.some((fila) => Number(fila.plazas_ocupadas) > 0)) {
    return {
      error: "No se puede cambiar: ya hay una reserva o propuesta en curso.",
    };
  }

  const { error } = await supabase
    .from("rutas_conductores")
    .update({
      origen,
      destino,
      ...columnasCoordenadas(origen, destino),
      fecha_salida: fechaSalida,
      fecha_llegada_prevista: llegada,
      espacio_disponible: espacioDisponible,
      precio_neto: precioNeto,
      precio_publicado: precioPublicado,
      acepta_mascotas: aceptaMascotas,
      updated_at: new Date().toISOString(),
    })
    .eq("id", rutaId)
    .eq("user_id", user.id)
    .eq("estado", "activa");

  if (error) return { error: supabaseErrorMessage(error) };

  if (hayQueTocarPlazas) {
    const avisoPlazas =
      "El viaje se ha guardado. Las plazas de este viaje no se han podido cambiar.";

    if (!conPasajeros || filas.length !== 1) {
      if (filas.length > 0) {
        const { error: borrarError } = await supabase
          .from("ofertas_capacidad")
          .delete()
          .eq("ruta_conductor_id", rutaId)
          .eq("tipo", "asiento");
        if (borrarError) {
          return {
            error: /permission denied/i.test(borrarError.message)
              ? avisoPlazas
              : supabaseErrorMessage(borrarError),
          };
        }
      }
      if (conPasajeros) {
        const { error: altaError } = await supabase.from("ofertas_capacidad").insert({
          ruta_conductor_id: rutaId,
          tipo: "asiento",
          plazas_totales: plazasAcompanante,
          plazas_ocupadas: 0,
          precio_neto: precioNetoPlaza,
          precio_publicado: precioPublicadoPlaza,
          estado: "disponible",
        });
        if (altaError) {
          return {
            error: /permission denied/i.test(altaError.message)
              ? avisoPlazas
              : supabaseErrorMessage(altaError),
          };
        }
      }
    } else {
      const { error: ofertaError } = await supabase
        .from("ofertas_capacidad")
        .update({
          plazas_totales: plazasAcompanante,
          precio_neto: precioNetoPlaza,
          precio_publicado: precioPublicadoPlaza,
          estado: "disponible",
        })
        .eq("id", filas[0].id);
      if (ofertaError) {
        return {
          error: /permission denied/i.test(ofertaError.message)
            ? avisoPlazas
            : supabaseErrorMessage(ofertaError),
        };
      }
    }
  }

  const guardadoSobre = await guardarOfertaSobre(supabase, rutaId, sobre);
  if (guardadoSobre.error) return { error: guardadoSobre.error };

  revalidatePath("/cuenta");
  revalidatePath("/rutas");
  revalidatePath(`/rutas/${rutaId}`);
  revalidatePath(`/perfil/${user.id}`);
  return { ok: true };
}
