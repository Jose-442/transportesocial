import { resolverMunicipio } from "@/lib/municipios-espana";

/** Consumo de referencia del coche que el pasajero no usa. Ficha TRA030. */
export const KWH_POR_KM_PASAJERO = 0.705;

export const ESTADOS_BONO = [
  "pendiente",
  "validado",
  "rechazado",
  "pagado",
] as const;

export type EstadoBono = (typeof ESTADOS_BONO)[number];

export const ETIQUETA_ESTADO_BONO: Record<EstadoBono, string> = {
  pendiente: "Pendiente",
  validado: "Validado",
  rechazado: "Rechazado",
  pagado: "Pagado",
};

const TURISMOS_CAE = new Set(["coche", "monovolumen"]);

export const KM_MINIMO_BONO_EUROS = 150;

/** Un bono en euros por cuenta validada. 0 si el viaje no cumple las normas. */
export function eurosBonoCuenta(input: {
  km: number | null | undefined;
  vehiculoTipo: string | null | undefined;
  origen: string;
  destino: string;
}): number {
  const km = Number(input.km);
  if (!Number.isFinite(km) || km < KM_MINIMO_BONO_EUROS) return 0;
  if (
    !caeOficialPosible({
      enCiudad: false,
      origen: input.origen,
      destino: input.destino,
      vehiculoTipo: input.vehiculoTipo,
      numPasajeros: 1,
    })
  ) {
    return 0;
  }
  if (km < 300) return 3;
  if (km < 500) return 5;
  return 8;
}

export function esEstadoBono(valor: string | null | undefined): valor is EstadoBono {
  return ESTADOS_BONO.includes(valor as EstadoBono);
}

export function kwhEstimadosPasajero(km: number, numPasajeros: number): number | null {
  if (!Number.isFinite(km) || km <= 0) return null;
  if (!Number.isInteger(numPasajeros) || numPasajeros < 1) return null;
  return Math.round(KWH_POR_KM_PASAJERO * km * numPasajeros * 1000) / 1000;
}

function provinciaDe(etiqueta: string): string | null {
  const municipio = resolverMunicipio(etiqueta, { incluirFrontera: true });
  const provincia = municipio?.provincia?.trim();
  return provincia ? provincia : null;
}

function esProvinciaEspanola(provincia: string): boolean {
  return provincia !== "Portugal" && provincia !== "Francia";
}

/** Encaje en la ficha TRA030. No certifica el viaje ni calcula un pago. */
export function caeOficialPosible(input: {
  enCiudad: boolean;
  origen: string;
  destino: string;
  vehiculoTipo: string | null | undefined;
  numPasajeros: number;
}): boolean {
  if (input.enCiudad) return false;
  if (!Number.isInteger(input.numPasajeros) || input.numPasajeros < 1) return false;
  if (!TURISMOS_CAE.has(String(input.vehiculoTipo ?? ""))) return false;

  const salida = provinciaDe(input.origen);
  const llegada = provinciaDe(input.destino);
  if (!salida || !llegada) return false;
  if (!esProvinciaEspanola(salida) || !esProvinciaEspanola(llegada)) return false;
  return salida !== llegada;
}

export function puntosDelBono(input: {
  origenRuta: string;
  destinoRuta: string;
  esTramo: boolean;
  tramoOrigen: string | null | undefined;
  tramoDestino: string | null | undefined;
}): { origen: string; destino: string } {
  const tramoOrigen = input.tramoOrigen?.trim() ?? "";
  const tramoDestino = input.tramoDestino?.trim() ?? "";
  if (input.esTramo && tramoOrigen && tramoDestino) {
    return { origen: tramoOrigen, destino: tramoDestino };
  }
  return { origen: input.origenRuta, destino: input.destinoRuta };
}
