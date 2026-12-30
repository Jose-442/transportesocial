import type { SupabaseClient } from "@supabase/supabase-js";
import {
  limitesBusqueda,
  type FiltrosListado,
} from "@/lib/listado-filters";
import { ofertaDisponible, resumenAsientosRuta } from "@/lib/capacidad/asientos";
import {
  aplicarOcupacionAOfertas,
  cargarOcupacionesPorRutas,
} from "@/lib/capacidad/ocupacion";
import { salidaYaPasada } from "@/lib/cuenta/salida-pasada";
import { rutaOfreceBulto } from "@/lib/espacio-opciones";
import { etiquetaDesdeBulto, parsePreciosBulto } from "@/lib/precios-bulto";
import { cargarParadasPorRutas } from "@/lib/rutas/cargar-paradas";
import {
  coincideFiltrosRutaConParadas,
  esBusquedaDeTramo,
  type ParadaRuta,
} from "@/lib/rutas/paradas";
import type { OfertaCapacidad, RutaConductor } from "@/types/database";

export type RutaListadoItem = RutaConductor & {
  tieneCapacidadExtra?: boolean;
  ofertasDisponibles?: number;
  asientoOfrecidas?: number;
  asientoOcupadas?: number;
  bultoDisponible?: boolean;
  precioPlazaPublicado?: number | null;
  precioPlazaNeto?: number | null;
  /** Precio del bulto libre (anuncio original o capacidad añadida). */
  precioBultoPublicado?: number | null;
  precioBultoNeto?: number | null;
  /** true = mostrar «Desde» (varios tamaños). */
  precioBultoDesde?: boolean;
  /** Tamaño del bulto libre a mostrar en el listado. */
  espacioBultoListado?: string | null;
  sobreDisponible?: boolean;
  precioSobrePublicado?: number | null;
  paradas?: ParadaRuta[];
  /** La búsqueda pedía un tramo de esta ruta (no solo extremos). */
  busquedaEsTramo?: boolean;
};

export function quedaSitioEnRuta(item: RutaListadoItem): boolean {
  const libres = Math.max(
    0,
    (item.asientoOfrecidas ?? 0) - (item.asientoOcupadas ?? 0)
  );
  return Boolean(
    item.bultoDisponible ||
      libres > 0 ||
      item.tieneCapacidadExtra ||
      item.sobreDisponible
  );
}

export async function enriquecerRutasConDisponibilidad(
  supabase: SupabaseClient,
  rutas: RutaConductor[]
): Promise<RutaListadoItem[]> {
  if (rutas.length === 0) return [];
  const ids = rutas.map((r) => r.id);
  const ofertasPorRuta = new Map<string, OfertaCapacidad[]>();
  const { data: ofertas } = await supabase
    .from("ofertas_capacidad")
    .select("*")
    .in("ruta_conductor_id", ids);
  for (const o of (ofertas as OfertaCapacidad[]) ?? []) {
    const lista = ofertasPorRuta.get(o.ruta_conductor_id) ?? [];
    lista.push(o);
    ofertasPorRuta.set(o.ruta_conductor_id, lista);
  }
  const ocupacionPorRuta = await cargarOcupacionesPorRutas(ids, supabase);

  return rutas.map((ruta) => {
    const ocupacion = ocupacionPorRuta.get(ruta.id) ?? {
      bultoOcupado: false,
      plazasOcupadas: 0,
      plazasPorOferta: new Map<string, number>(),
    };
    const ofertasRuta = aplicarOcupacionAOfertas(
      ofertasPorRuta.get(ruta.id) ?? [],
      ocupacion
    );
    const disponibles = ofertasRuta.filter(ofertaDisponible);
    const { ofrecidas, ocupadas } = resumenAsientosRuta(ofertasRuta);
    const ofertaBultoLibre = disponibles.find((o) => o.tipo === "bulto");
    const ofertaSobre = ofertasRuta.find(
      (o) => o.tipo === "sobre" && o.estado === "disponible"
    );
    const bultoOriginalLibre =
      rutaOfreceBulto(ruta.espacio_disponible) && !ocupacion.bultoOcupado;
    const bultoDisponible = bultoOriginalLibre || Boolean(ofertaBultoLibre);
    const extraPostReserva =
      ruta.estado === "reservada" && Boolean(ofertaBultoLibre);
    const asiento = ofertasRuta.find((o) => o.tipo === "asiento");
    let precioBultoPublicado: number | null = null;
    let precioBultoNeto: number | null = null;
    let precioBultoDesde = false;
    if (bultoOriginalLibre) {
      const etiqueta = etiquetaDesdeBulto(
        parsePreciosBulto(ruta.precios_bulto),
        Number(ruta.precio_publicado)
      );
      if (etiqueta) {
        precioBultoPublicado = etiqueta.importe;
        precioBultoDesde = etiqueta.desde;
        precioBultoNeto = Number(ruta.precio_neto);
      }
    } else if (ofertaBultoLibre) {
      precioBultoPublicado = Number(ofertaBultoLibre.precio_publicado);
      precioBultoNeto = Number(ofertaBultoLibre.precio_neto);
    }
    const espacioBultoListado = bultoOriginalLibre
      ? ruta.espacio_disponible
      : ofertaBultoLibre?.espacio_tamano ?? null;

    return {
      ...ruta,
      tieneCapacidadExtra: extraPostReserva,
      ofertasDisponibles: disponibles.length,
      asientoOfrecidas: ofrecidas,
      asientoOcupadas: ocupadas,
      bultoDisponible,
      precioPlazaPublicado: asiento ? Number(asiento.precio_publicado) : null,
      precioPlazaNeto: asiento ? Number(asiento.precio_neto) : null,
      precioBultoPublicado,
      precioBultoNeto,
      precioBultoDesde,
      espacioBultoListado,
      sobreDisponible: Boolean(ofertaSobre),
      precioSobrePublicado: ofertaSobre
        ? Number(ofertaSobre.precio_publicado)
        : null,
    };
  });
}

export async function listarRutasConCapacidad(
  supabase: SupabaseClient,
  filtros: FiltrosListado
): Promise<RutaListadoItem[]> {
  const limites = limitesBusqueda(filtros);
  if (!limites) return [];
  const ahoraIso = new Date().toISOString();

  // Sin filtrar origen/destino en SQL: así salen también los tramos
  // (p. ej. Zaragoza→Lleida dentro de Madrid→Barcelona).
  const consulta = (estado: "activa" | "reservada") => {
    let query = supabase
      .from("rutas_conductores")
      .select("*")
      .eq("estado", estado)
      .gte("fecha_llegada_prevista", ahoraIso);
    if (limites.fechas) query = query.in("fecha_salida", limites.fechas);
    return query
      .order("fecha_llegada_prevista", { ascending: true })
      .limit(400);
  };

  const [{ data: activasRaw }, { data: reservadasRaw }] = await Promise.all([
    consulta("activa"),
    consulta("reservada"),
  ]);

  const candidatas = [
    ...((activasRaw as RutaConductor[]) ?? []),
    ...((reservadasRaw as RutaConductor[]) ?? []),
  ];
  const paradasPorRuta = await cargarParadasPorRutas(
    supabase,
    candidatas.map((r) => r.id)
  );

  const filtrarPorFiltros = (rutas: RutaConductor[]) =>
    rutas.filter((r) => {
      if (r.en_ciudad) return false;
      if (salidaYaPasada(r.fecha_llegada_prevista || r.fecha_salida)) {
        return false;
      }
      const paradas = paradasPorRuta.get(r.id) ?? [];
      return coincideFiltrosRutaConParadas(r, paradas, filtros);
    });

  const activas = filtrarPorFiltros((activasRaw as RutaConductor[]) ?? []);
  const reservadas = filtrarPorFiltros(
    (reservadasRaw as RutaConductor[]) ?? []
  );

  const todasLasRutas = [...activas, ...reservadas];
  const enriquecidas = await enriquecerRutasConDisponibilidad(
    supabase,
    todasLasRutas
  );
  const porId = new Map<string, RutaListadoItem>();
  for (const item of enriquecidas) {
    const paradas = paradasPorRuta.get(item.id) ?? [];
    const tramo =
      Boolean(filtros.origen && filtros.destino) &&
      esBusquedaDeTramo(
        item,
        paradas,
        filtros.origen ?? "",
        filtros.destino ?? ""
      );
    porId.set(item.id, { ...item, paradas, busquedaEsTramo: tramo });
  }

  const activasItems = activas
    .map((ruta) => porId.get(ruta.id))
    .filter((item): item is RutaListadoItem => Boolean(item))
    .filter(quedaSitioEnRuta);

  const reservadasConOferta = reservadas
    .map((ruta) => porId.get(ruta.id))
    .filter((item): item is RutaListadoItem => Boolean(item))
    .filter(quedaSitioEnRuta);

  return [...activasItems, ...reservadasConOferta].sort(
    (a, b) =>
      new Date(a.fecha_llegada_prevista).getTime() -
      new Date(b.fecha_llegada_prevista).getTime()
  );
}
