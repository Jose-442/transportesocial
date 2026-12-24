import type { SupabaseClient } from "@supabase/supabase-js";
import { horaEnMadrid } from "@/lib/datetime-form";
import { ESPACIO_OPCIONES, rutaOfreceBulto } from "@/lib/espacio-opciones";
import {
  EMPTY_NUEVA_RUTA_DRAFT,
  type NuevaRutaDraft,
} from "@/lib/form-draft";
import { cargarParadasPorRutas } from "@/lib/rutas/cargar-paradas";
import type { OfertaCapacidad, RutaConductor } from "@/types/database";

export function partirEspacioGuardado(espacio: string): {
  tamano: string;
  detalle: string;
} {
  const valor = espacio.trim();
  for (const opcion of ESPACIO_OPCIONES) {
    if (valor === opcion) return { tamano: opcion, detalle: "" };
    const prefijo = `${opcion}.`;
    if (valor.startsWith(prefijo)) {
      return { tamano: opcion, detalle: valor.slice(prefijo.length).trim() };
    }
  }
  return { tamano: "", detalle: "" };
}

export function eurosCampo(valor: number | string | null | undefined): string {
  const n = Number(valor);
  if (!Number.isFinite(n) || n <= 0) return "";
  return String(n);
}

/** Viaje del propio conductor listo para publicar otra vez: todo igual menos la fecha. */
export async function cargarRutaParaRepetir(
  supabase: SupabaseClient,
  rutaId: string,
  userId: string
): Promise<NuevaRutaDraft | null> {
  const { data } = await supabase
    .from("rutas_conductores")
    .select("*")
    .eq("id", rutaId)
    .eq("user_id", userId)
    .maybeSingle();
  if (!data) return null;
  const ruta = data as RutaConductor;
  if (ruta.en_ciudad) return null;

  const { data: ofertasRaw } = await supabase
    .from("ofertas_capacidad")
    .select("*")
    .eq("ruta_conductor_id", rutaId)
    .order("created_at", { ascending: true });
  const ofertasRepetir = (ofertasRaw as OfertaCapacidad[] | null) ?? [];
  const asiento = ofertasRepetir.find((o) => o.tipo === "asiento");
  const sobre = ofertasRepetir.find((o) => o.tipo === "sobre");
  const plazas =
    asiento && asiento.plazas_totales >= 1
      ? String(asiento.plazas_totales)
      : "";

  const conBulto = rutaOfreceBulto(ruta.espacio_disponible);
  const conPasajeros = plazas !== "";
  if (!conBulto && !conPasajeros && !sobre) return null;
  const espacio = conBulto
    ? partirEspacioGuardado(ruta.espacio_disponible)
    : { tamano: "", detalle: "" };

  const paradasMap = await cargarParadasPorRutas(supabase, [rutaId]);
  const paradas = (paradasMap.get(rutaId) ?? []).map((p) => ({
    municipio: p.municipio,
    hora: p.hora_paso ? horaEnMadrid(String(p.hora_paso)) : "",
  }));

  return {
    ...EMPTY_NUEVA_RUTA_DRAFT,
    origen: ruta.origen,
    destino: ruta.destino,
    fecha_salida: "",
    hora_salida: horaEnMadrid(String(ruta.fecha_llegada_prevista)),
    paradas,
    tipo_oferta:
      conBulto && conPasajeros
        ? "bulto_y_pasajeros"
        : conBulto
          ? "solo_bulto"
          : conPasajeros
            ? "solo_pasajeros"
            : "",
    espacio_tamano: espacio.tamano,
    espacio_detalle: espacio.detalle,
    plazas_acompanante: conPasajeros ? plazas : "0",
    plazas_marcadas: true,
    precio_neto: conBulto ? eurosCampo(ruta.precio_neto) : "",
    precio_neto_plaza: conPasajeros ? eurosCampo(asiento?.precio_neto) : "",
    acepta_mascotas:
      ruta.acepta_mascotas === true
        ? "si"
        : ruta.acepta_mascotas === false
          ? "no"
          : "",
    lleva_sobre: Boolean(sobre),
    precio_neto_sobre: sobre ? eurosCampo(sobre.precio_neto) : "",
  };
}
