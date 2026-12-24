import {
  formatEspacioDisponibleListado,
  rutaOfreceBulto,
} from "@/lib/espacio-opciones";
import type { RutaConductor } from "@/types/database";

export type OfertaRutaInput = {
  espacio_disponible: string;
  asientoOfrecidas?: number;
  bultoDisponible?: boolean;
  tieneCapacidadExtra?: boolean;
  sobreDisponible?: boolean;
  estado: RutaConductor["estado"];
};

function lineaBulto(espacio: string): string {
  const tamano = formatEspacioDisponibleListado(espacio);
  return `Bulto (${tamano})`;
}

function ofreceBultoEnListado(input: OfertaRutaInput): boolean {
  if (input.bultoDisponible === false) return false;
  return rutaOfreceBulto(input.espacio_disponible);
}

/**
 * Solo el bulto en texto. Las plazas van aparte: «1 asiento libre» + pintitos
 * (así no se confunde con «acompañante»).
 */
export function lineasOfertaRuta(input: OfertaRutaInput): string[] {
  const { espacio_disponible } = input;
  const conBulto = ofreceBultoEnListado(input);
  const lineas: string[] = [];
  if (conBulto) lineas.push(lineaBulto(espacio_disponible));
  if (input.sobreDisponible) lineas.push("Sobre o cajita muy pequeña");
  return lineas;
}

/** Etiqueta del listado junto a los pintitos. */
export function etiquetaAsientosLibres(libres: number): string | null {
  const n = Math.max(0, Math.floor(libres));
  if (n < 1) return null;
  return n === 1 ? "1 asiento libre" : `${n} asientos libres`;
}

/** Composición original del anuncio, sin restar lo ya reservado. */
export function ofertaOriginalRuta(input: {
  espacio_disponible: string;
  plazasTotales: number;
}): OfertaRutaInput {
  return {
    espacio_disponible: input.espacio_disponible,
    asientoOfrecidas: input.plazasTotales,
    bultoDisponible: rutaOfreceBulto(input.espacio_disponible),
    estado: "activa",
  };
}

export function badgeOfertaRuta(input: OfertaRutaInput): string {
  const plazas = input.asientoOfrecidas ?? 0;
  const conBulto = ofreceBultoEnListado(input);
  if (!conBulto) {
    if (plazas === 1) return "Solo pasajeros 1 plaza";
    if (plazas > 1) return `Solo pasajeros ${plazas} plazas`;
    if (plazas <= 0 && input.sobreDisponible) return "Sobre o cajita";
    return "Solo pasajeros";
  }
  if (plazas <= 0) return "Solo bulto";
  if (plazas === 1) return "Bulto + 1 plaza";
  return `Bulto + ${plazas} plazas`;
}

type OcupacionOferta = {
  ofreceBulto: boolean;
  bultoOcupado: boolean;
  plazasOfrecidas: number;
  plazasOcupadas: number;
};

/**
 * Lo ya cogido del anuncio (globo corto).
 * Ej.: «Reservada 1 plaza», «Reservado el bulto».
 */
export function fraseReservado(opts: OcupacionOferta): string | null {
  const bultoReservado = opts.ofreceBulto && opts.bultoOcupado;
  const plazas = Math.max(0, Math.floor(opts.plazasOcupadas));
  if (!bultoReservado && plazas <= 0) return null;
  if (bultoReservado && plazas <= 0) return "Reservado el bulto";
  if (!bultoReservado && plazas === 1) return "Reservada 1 plaza";
  if (!bultoReservado && plazas > 1) return `Reservadas ${plazas} plazas`;
  if (bultoReservado && plazas === 1) return "Reservados el bulto y 1 plaza";
  return `Reservados el bulto y ${plazas} plazas`;
}

/**
 * Lo que aún se puede reservar (además del anuncio original).
 * Una sola frase: bulto y/o plazas libres.
 */
export function fraseQuedaLibre(opts: OcupacionOferta): string | null {
  const ofrecidas = Math.max(0, Math.floor(opts.plazasOfrecidas));
  const ocupadas = Math.max(0, Math.floor(opts.plazasOcupadas));
  if (!opts.ofreceBulto && ofrecidas < 1) return null;

  const bultoLibre = opts.ofreceBulto && !opts.bultoOcupado;
  const plazasLibres = Math.max(0, ofrecidas - ocupadas);
  const partes: string[] = [];
  if (bultoLibre) partes.push("el bulto");
  if (plazasLibres > 0) {
    partes.push(plazasLibres === 1 ? "1 plaza" : `${plazasLibres} plazas`);
  }
  if (partes.length === 0) return "No queda nada libre";
  if (partes.length === 1) return `Queda libre: ${partes[0]}`;
  return `Queda libre: ${partes.join(" y ")}`;
}
