import { createAdminClient } from "@/lib/supabase/admin";
import { kmPorCarretera } from "@/lib/km-carretera";
import {
  caeOficialPosible,
  kwhEstimadosPasajero,
  puntosDelBono,
} from "@/lib/bono-energetico";

type ReservaBono = {
  id: string;
  cliente_id: string;
  transportista_id: string;
  ruta_conductor_id: string | null;
  cantidad: number | null;
  num_pasajeros: number | null;
  es_tramo?: boolean | null;
  tramo_origen?: string | null;
  tramo_destino?: string | null;
  estado: string;
};

function faltaTabla(mensaje: string | undefined): boolean {
  return /bonos_energeticos|schema cache|does not exist/i.test(mensaje ?? "");
}

/**
 * Crea o actualiza el bono de una reserva de plaza.
 * Si falta el SQL o fallan los kilómetros, la reserva sigue igual.
 */
export async function guardarBonoDeReserva(reservaId: string): Promise<void> {
  const admin = createAdminClient();
  if (!admin || !reservaId) return;

  try {
    const { data: reservaRaw, error: errorReserva } = await admin
      .from("reservas")
      .select(
        "id, cliente_id, transportista_id, ruta_conductor_id, cantidad, num_pasajeros, es_tramo, tramo_origen, tramo_destino, estado"
      )
      .eq("id", reservaId)
      .maybeSingle();

    if (errorReserva || !reservaRaw) return;
    const reserva = reservaRaw as ReservaBono;
    if (!reserva.ruta_conductor_id) return;
    if (reserva.estado === "cancelado") return;

    const pasajeros = Math.max(
      0,
      Math.floor(Number(reserva.num_pasajeros ?? reserva.cantidad ?? 0))
    );
    if (pasajeros < 1) return;

    const { data: ruta } = await admin
      .from("rutas_conductores")
      .select("origen, destino, en_ciudad, user_id")
      .eq("id", reserva.ruta_conductor_id)
      .maybeSingle();
    if (!ruta || ruta.en_ciudad) return;

    const { data: perfil } = await admin
      .from("profiles")
      .select("vehiculo_tipo")
      .eq("id", reserva.transportista_id)
      .maybeSingle();

    const puntos = puntosDelBono({
      origenRuta: String(ruta.origen ?? ""),
      destinoRuta: String(ruta.destino ?? ""),
      esTramo: Boolean(reserva.es_tramo),
      tramoOrigen: reserva.tramo_origen,
      tramoDestino: reserva.tramo_destino,
    });

    const rutaKm = await kmPorCarretera(puntos.origen, puntos.destino);
    const km = rutaKm.ok && rutaKm.km > 0 ? rutaKm.km : null;
    const kwh = km == null ? null : kwhEstimadosPasajero(km, pasajeros);
    const vehiculoTipo =
      typeof perfil?.vehiculo_tipo === "string" ? perfil.vehiculo_tipo : null;

    const fila = {
      reserva_id: reserva.id,
      cliente_id: reserva.cliente_id,
      transportista_id: reserva.transportista_id,
      origen: puntos.origen,
      destino: puntos.destino,
      km,
      kwh,
      num_pasajeros: pasajeros,
      vehiculo_tipo: vehiculoTipo,
      cae_oficial_posible: caeOficialPosible({
        enCiudad: false,
        origen: puntos.origen,
        destino: puntos.destino,
        vehiculoTipo,
        numPasajeros: pasajeros,
      }),
      updated_at: new Date().toISOString(),
    };

    const { data: existente, error: errorLee } = await admin
      .from("bonos_energeticos")
      .select("id, estado")
      .eq("reserva_id", reserva.id)
      .maybeSingle();

    if (errorLee) {
      if (!faltaTabla(errorLee.message)) {
        console.error("[bono] leer", errorLee.message);
      }
      return;
    }

    if (existente?.estado && existente.estado !== "pendiente") return;

    if (existente?.id) {
      const { error } = await admin
        .from("bonos_energeticos")
        .update(fila)
        .eq("id", existente.id)
        .eq("estado", "pendiente");
      if (error && !faltaTabla(error.message)) {
        console.error("[bono] actualizar", error.message);
      }
      return;
    }

    const { error } = await admin.from("bonos_energeticos").insert({
      ...fila,
      estado: "pendiente",
    });
    if (error && !faltaTabla(error.message)) {
      console.error("[bono] crear", error.message);
    }
  } catch (err) {
    console.error("[bono] guardar", err);
  }
}

export async function intentarValidarBono(reservaId: string): Promise<void> {
  const admin = createAdminClient();
  if (!admin || !reservaId) return;
  const { error } = await admin.rpc("intentar_validar_bono", {
    p_reserva_id: reservaId,
  });
  if (error && !faltaTabla(error.message) && !/intentar_validar_bono/i.test(error.message)) {
    console.error("[bono] validar", error.message);
  }
  const { acreditarSaldosBonosSiActivo } = await import(
    "@/lib/bono-acreditar-saldos"
  );
  await acreditarSaldosBonosSiActivo();
}
