import { calcPrecioConComision } from "@/lib/pricing";
import { COMMISSION_RATE } from "@/lib/constants";
import {
  ESPACIO_OPCIONES,
  type EspacioOpcion,
} from "@/lib/espacio-opciones";
import {
  isTipoVehiculo,
  type TipoVehiculo,
} from "@/lib/vehiculo";
import { formatEur } from "@/lib/pricing";

/** €/km del precio FINAL visible (bruto), como el mínimo actual de 0,04. */
export const TARIFA_BULTO_POR_TAMANO: Record<
  EspacioOpcion,
  { minEurKm: number; maxEurKm: number }
> = {
  "Pequeño (Maleta)": { minEurKm: 0.04, maxEurKm: 0.12 },
  "Medio (Frigorífico estándar)": { minEurKm: 0.08, maxEurKm: 0.22 },
  "Más grande": { minEurKm: 0.12, maxEurKm: 0.35 },
  "XXL (Mudanza completa)": { minEurKm: 0.2, maxEurKm: 1.2 },
};

/** Techo fijo península para XXL (precio visible). */
export const TECHO_XXL_PENINSULA_EUR = 500;

/**
 * Km de referencia barrio↔barrio en trayectos urbanos.
 * No hay coordenadas por barrio: sirve para rangos y «Precio recomendado»
 * igual que en carretera (unos 20 km de ciudad media).
 */
export const KM_REFERENCIA_CIUDAD = 20;

/** Multiplicador solo del máximo. El mínimo no se multiplica. */
export const MULTIPLICADOR_MAX_VEHICULO: Record<TipoVehiculo, number> = {
  coche: 1,
  monovolumen: 1.05,
  furgoneta_pequena: 1.1,
  pickup: 1.15,
  remolque_abierto: 1.15,
  furgon_grande: 1.25,
  camion_mediano: 1.4,
  trailer: 1.6,
  moto: 1,
};

/** Tamaño máximo que puede ofrecer cada vehículo. */
export const TAMANO_MAX_VEHICULO: Record<TipoVehiculo, EspacioOpcion> = {
  coche: "Pequeño (Maleta)",
  monovolumen: "Medio (Frigorífico estándar)",
  furgoneta_pequena: "Más grande",
  pickup: "Más grande",
  remolque_abierto: "Más grande",
  furgon_grande: "XXL (Mudanza completa)",
  camion_mediano: "XXL (Mudanza completa)",
  trailer: "XXL (Mudanza completa)",
  moto: "Pequeño (Maleta)",
};

const ORDEN_TAMANO: EspacioOpcion[] = [...ESPACIO_OPCIONES];

export function indiceTamano(tamano: string): number {
  return ORDEN_TAMANO.indexOf(tamano as EspacioOpcion);
}

export function esEspacioOpcion(valor: string): valor is EspacioOpcion {
  return (ESPACIO_OPCIONES as readonly string[]).includes(valor);
}

/** En moto el bulto es siempre el pequeño. No se pregunta el tamaño. */
export function tamanoBultoFijo(
  tipo: string | null | undefined
): EspacioOpcion | null {
  return tipo === "moto" ? "Pequeño (Maleta)" : null;
}

export function espacioTamanoParaGuardar(
  tipo: string | null | undefined,
  elegido: string
): string {
  return tamanoBultoFijo(tipo) ?? elegido;
}

export function tamanosPermitidosParaVehiculo(
  tipo: string | null | undefined
): EspacioOpcion[] {
  if (!tipo || !isTipoVehiculo(tipo)) {
    return [...ESPACIO_OPCIONES];
  }
  const max = TAMANO_MAX_VEHICULO[tipo];
  const maxIdx = indiceTamano(max);
  return ORDEN_TAMANO.filter((_, i) => i <= maxIdx);
}

export function multiplicadorMaxVehiculo(
  tipo: string | null | undefined
): number {
  if (!tipo || !isTipoVehiculo(tipo)) return 1;
  return MULTIPLICADOR_MAX_VEHICULO[tipo];
}

function eurosEnteroArriba(valor: number): number {
  if (!Number.isFinite(valor) || valor <= 0) return 0;
  return Math.ceil(valor - 1e-9);
}

/** Neto entero máximo para que el bruto no pase de `publicadoMax`. */
export function netoMaximoDesdePublicado(publicadoMax: number): number {
  if (!Number.isFinite(publicadoMax) || publicadoMax <= 0) return 0;
  const netoExacto = publicadoMax / (1 + COMMISSION_RATE);
  let neto = Math.floor(netoExacto + 1e-9);
  while (neto > 0 && calcPrecioConComision(neto) > publicadoMax + 1e-9) {
    neto -= 1;
  }
  while (calcPrecioConComision(neto + 1) <= publicadoMax + 1e-9) {
    neto += 1;
  }
  return Math.max(0, neto);
}

export function rangoPrecioVisibleBulto(opts: {
  tamano: string;
  km: number;
  tipoVehiculo?: string | null;
}): { minVisible: number; maxVisible: number } | null {
  if (!esEspacioOpcion(opts.tamano)) return null;
  if (!Number.isFinite(opts.km) || opts.km <= 0) return null;

  const tarifa = TARIFA_BULTO_POR_TAMANO[opts.tamano];
  const mult = multiplicadorMaxVehiculo(opts.tipoVehiculo);
  let minVisible = eurosEnteroArriba(opts.km * tarifa.minEurKm);
  let maxVisible = eurosEnteroArriba(opts.km * tarifa.maxEurKm * mult);

  if (opts.tamano === "XXL (Mudanza completa)") {
    maxVisible = Math.min(maxVisible, TECHO_XXL_PENINSULA_EUR);
  }
  if (maxVisible < minVisible) maxVisible = minVisible;

  return { minVisible, maxVisible };
}

/** Neto mínimo entero para que el precio visible llegue al mínimo. */
export function netoMinimoDesdePublicado(publicadoMin: number): number {
  if (!Number.isFinite(publicadoMin) || publicadoMin <= 0) return 1;
  let neto = Math.max(1, Math.ceil(publicadoMin / (1 + COMMISSION_RATE) - 1e-9));
  while (neto > 1 && calcPrecioConComision(neto - 1) + 1e-9 >= publicadoMin) {
    neto -= 1;
  }
  while (calcPrecioConComision(neto) + 1e-9 < publicadoMin) {
    neto += 1;
  }
  return neto;
}

/** Neto recomendado (mitad del rango permitido; no el máximo). */
export function sugerirNetoRecomendado(opts: {
  tamano: string;
  km: number;
  tipoVehiculo?: string | null;
}): number | null {
  const rango = rangoPrecioVisibleBulto(opts);
  if (!rango) return null;
  const netoMin = netoMinimoDesdePublicado(rango.minVisible);
  const netoMax = netoMaximoDesdePublicado(rango.maxVisible);
  return Math.max(netoMin, Math.round((netoMin + netoMax) / 2));
}

/** Sugerencia de neto para un tamaño inferior a partir del neto del tamaño mayor. */
export function sugerirNetoTamanoInferior(opts: {
  netoMayor: number;
  tamanoMayor: string;
  tamanoInferior: string;
}): number | null {
  if (!esEspacioOpcion(opts.tamanoMayor) || !esEspacioOpcion(opts.tamanoInferior)) {
    return null;
  }
  const iMayor = indiceTamano(opts.tamanoMayor);
  const iInf = indiceTamano(opts.tamanoInferior);
  if (iInf < 0 || iMayor < 0 || iInf >= iMayor) return null;
  if (!Number.isFinite(opts.netoMayor) || opts.netoMayor <= 0) return null;

  const maxMayor = TARIFA_BULTO_POR_TAMANO[opts.tamanoMayor].maxEurKm;
  const maxInf = TARIFA_BULTO_POR_TAMANO[opts.tamanoInferior].maxEurKm;
  const factor = maxInf / maxMayor;
  return Math.max(1, Math.round(opts.netoMayor * factor));
}

export function mensajePrecioBultoDemasiadoBajo(minVisible: number): string {
  return `Precio mínimo: ${formatEur(netoMinimoDesdePublicado(minVisible))}.`;
}

export function mensajePrecioBultoDemasiadoAlto(opts: {
  maxVisible: number;
  netoMaximo: number;
}): string {
  return (
    `Ese precio es demasiado alto, recuerda que es una App de economia colaborativa, es un extra para que aproveches los espacios ` +
    `(Precio máx. estimado ${formatEur(opts.netoMaximo)}).`
  );
}

export function errorSiPrecioBultoFueraDeRango(opts: {
  tamano: string;
  km: number;
  precioVisible: number;
  tipoVehiculo?: string | null;
}): string | null {
  const permitidos = tamanosPermitidosParaVehiculo(opts.tipoVehiculo);
  if (
    esEspacioOpcion(opts.tamano) &&
    opts.tipoVehiculo &&
    isTipoVehiculo(opts.tipoVehiculo) &&
    !permitidos.includes(opts.tamano)
  ) {
    return "Con tu tipo de vehículo no puedes ofrecer ese tamaño de bulto.";
  }

  const rango = rangoPrecioVisibleBulto({
    tamano: opts.tamano,
    km: opts.km,
    tipoVehiculo: opts.tipoVehiculo,
  });
  if (!rango) return null;

  const vis = Math.round(opts.precioVisible * 100) / 100;
  if (vis + 1e-9 < rango.minVisible) {
    return mensajePrecioBultoDemasiadoBajo(rango.minVisible);
  }
  if (vis > rango.maxVisible + 1e-9) {
    return mensajePrecioBultoDemasiadoAlto({
      maxVisible: rango.maxVisible,
      netoMaximo: netoMaximoDesdePublicado(rango.maxVisible),
    });
  }
  return null;
}
