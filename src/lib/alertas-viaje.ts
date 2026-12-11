import {
  coincideFiltrosRutaConParadas,
  type ParadaRuta,
} from "@/lib/rutas/paradas";

export type AlertaViaje = {
  id: string;
  user_id: string;
  origen: string;
  destino: string;
  fecha: string;
};

/** Misma lógica que la búsqueda: cuenta también paradas intermedias. */
export function alertaCoincideConRuta(
  alerta: Pick<AlertaViaje, "origen" | "destino" | "fecha">,
  ruta: { origen: string; destino: string; fecha_salida: string },
  paradas: Pick<ParadaRuta, "orden" | "municipio">[] = []
): boolean {
  return coincideFiltrosRutaConParadas(ruta, paradas, {
    origen: alerta.origen,
    destino: alerta.destino,
    fecha: alerta.fecha,
  });
}
