export const DISTINTIVOS_AMBIENTALES = [
  "sin_distintivo",
  "B",
  "C",
  "eco",
  "cero",
] as const;

export type DistintivoAmbiental = (typeof DISTINTIVOS_AMBIENTALES)[number];

export const DISTINTIVO_AMBIENTAL_LABELS: Record<DistintivoAmbiental, string> = {
  sin_distintivo: "Sin distintivo",
  B: "B (amarillo)",
  C: "C (verde)",
  eco: "Eco",
  cero: "Cero emisiones",
};

export const DISTINTIVO_AMBIENTAL_OPTIONS = DISTINTIVOS_AMBIENTALES.map(
  (value) => ({
    value,
    label: DISTINTIVO_AMBIENTAL_LABELS[value],
  })
);

export const VEHICULO_ANIO_MIN = 1980;
export const VEHICULO_ANIO_MAX = new Date().getFullYear();
export const VEHICULO_ANIO_OPTIONS = Array.from(
  { length: VEHICULO_ANIO_MAX - VEHICULO_ANIO_MIN + 1 },
  (_, i) => {
    const year = String(VEHICULO_ANIO_MAX - i);
    return { value: year, label: year };
  }
);
export const VEHICULO_MARCA_MAX = 60;
export const VEHICULO_MODELO_MAX = 60;

export const TIPOS_VEHICULO = [
  "coche",
  "monovolumen",
  "pickup",
  "remolque_abierto",
  "furgoneta_pequena",
  "furgon_grande",
  "camion_mediano",
  "trailer",
  "moto",
] as const;

export type TipoVehiculo = (typeof TIPOS_VEHICULO)[number];

export const TIPO_VEHICULO_LABELS: Record<TipoVehiculo, string> = {
  coche: "Coche",
  monovolumen: "Monovolumen",
  furgoneta_pequena: "Furgoneta pequeña",
  furgon_grande: "Furgón grande",
  camion_mediano: "Camión mediano",
  trailer: "Tráiler",
  pickup: "Pickup",
  remolque_abierto: "Remolque abierto",
  moto: "Moto",
};

export const ERROR_CAMBIO_VEHICULO_CON_VIAJE =
  "No puedes cambiar el vehículo mientras tengas un viaje publicado con plazas o bultos.";

export const ERROR_BICI_SOLO_CIUDAD =
  "Con la bicicleta solo puedes publicar trayectos dentro de tu ciudad, y solo paquetes.";

export const ERROR_BICI_SOLO_PAQUETES =
  "Con la bicicleta solo puedes ofrecer paquetes.";

export const ERROR_MOTO_UNA_PLAZA = "En moto solo puedes ofrecer 1 plaza.";

/** Tope de la columna en la base de datos. No es un máximo de la web. */
export const PLAZAS_TOPE_BASE_DATOS = 32767;

/** null = sin tope. La moto solo puede ofrecer 1 plaza. */
export function plazasMaximasVehiculo(
  tipo: string | null | undefined
): number | null {
  if (tipo === "bici") return 0;
  if (tipo === "moto") return 1;
  return null;
}

export function plazasOfrecidasValidas(
  tipo: string | null | undefined,
  plazas: number
): boolean {
  if (
    !Number.isInteger(plazas) ||
    plazas < 1 ||
    plazas > PLAZAS_TOPE_BASE_DATOS
  ) {
    return false;
  }
  const tope = plazasMaximasVehiculo(tipo);
  if (tope === 0) return false;
  if (tope == null) return true;
  return plazas <= tope;
}

export function vehiculoPuedeCarretera(
  tipo: string | null | undefined
): boolean {
  return tipo !== "bici";
}

export const TIPO_VEHICULO_OPTIONS = TIPOS_VEHICULO.map((value) => ({
  value,
  label: TIPO_VEHICULO_LABELS[value],
}));

export const ERROR_VEHICULO_INCOMPLETO =
  'Pulsa abajo en: "Datos del vehículo" y complétalos antes de continuar';

export function isDistintivoAmbiental(value: string): value is DistintivoAmbiental {
  return (DISTINTIVOS_AMBIENTALES as readonly string[]).includes(value);
}

export function isTipoVehiculo(value: string): value is TipoVehiculo {
  return (TIPOS_VEHICULO as readonly string[]).includes(value);
}

/** Mayúsculas, sin espacios ni guiones. Null si no parece una matrícula. */
export function normalizarMatricula(value: string): string | null {
  const limpia = value.toUpperCase().replace(/[^A-Z0-9]/g, "");
  if (limpia.length < 4 || limpia.length > 10) return null;
  if (!/[A-Z]/.test(limpia) || !/[0-9]/.test(limpia)) return null;
  return limpia;
}

export function perfilVehiculoIncompleto(profile: {
  vehiculo_marca?: string | null;
  vehiculo_modelo?: string | null;
  vehiculo_anio?: number | null;
  distintivo_ambiental?: string | null;
  vehiculo_matricula?: string | null;
  vehiculo_tipo?: string | null;
}): boolean {
  if (
    Object.prototype.hasOwnProperty.call(profile, "vehiculo_tipo") &&
    !isTipoVehiculo(profile.vehiculo_tipo ?? "")
  ) {
    return true;
  }
  if (!profile.vehiculo_marca?.trim()) return true;
  if (!profile.vehiculo_modelo?.trim()) return true;
  if (
    !profile.vehiculo_anio ||
    profile.vehiculo_anio < VEHICULO_ANIO_MIN ||
    profile.vehiculo_anio > VEHICULO_ANIO_MAX
  ) {
    return true;
  }
  if (
    !profile.distintivo_ambiental ||
    !isDistintivoAmbiental(profile.distintivo_ambiental)
  ) {
    return true;
  }
  if (
    Object.prototype.hasOwnProperty.call(profile, "vehiculo_matricula") &&
    !normalizarMatricula(profile.vehiculo_matricula ?? "")
  ) {
    return true;
  }
  return false;
}

export function resumenVehiculoPublico(profile: {
  vehiculo_tipo?: string | null;
  vehiculo_marca?: string | null;
  vehiculo_modelo?: string | null;
  vehiculo_anio?: number | null;
  distintivo_ambiental?: string | null;
}): string | null {
  if (perfilVehiculoIncompleto(profile)) return null;

  const marca = profile.vehiculo_marca?.trim() ?? "";
  const modelo = profile.vehiculo_modelo?.trim() ?? "";
  const anio = profile.vehiculo_anio;
  const distintivoClave = profile.distintivo_ambiental;
  if (
    !marca ||
    !modelo ||
    !anio ||
    !distintivoClave ||
    !isDistintivoAmbiental(distintivoClave)
  ) {
    return null;
  }

  return `${marca} ${modelo} (${anio}) · ${DISTINTIVO_AMBIENTAL_LABELS[distintivoClave]}`;
}

/** Lo que se puede enseñar del vehículo en listados / ficha pública. La matrícula no entra. */
export function datosVehiculoVisibles(profile: {
  vehiculo_tipo?: string | null;
  vehiculo_marca?: string | null;
  vehiculo_modelo?: string | null;
  vehiculo_anio?: number | null;
  distintivo_ambiental?: string | null;
}): { label: string; valor: string }[] {
  const lineas: { label: string; valor: string }[] = [];
  if (profile.vehiculo_tipo && isTipoVehiculo(profile.vehiculo_tipo)) {
    lineas.push({
      label: "Tipo de vehículo",
      valor: TIPO_VEHICULO_LABELS[profile.vehiculo_tipo],
    });
  }
  const marca = profile.vehiculo_marca?.trim() ?? "";
  const modelo = profile.vehiculo_modelo?.trim() ?? "";
  const marcaModelo = [marca, modelo].filter(Boolean).join(" ");
  if (marcaModelo) {
    lineas.push({ label: "Marca y modelo", valor: marcaModelo });
  }
  if (profile.vehiculo_anio) {
    lineas.push({
      label: "Año de matriculación",
      valor: String(profile.vehiculo_anio),
    });
  }
  if (
    profile.distintivo_ambiental &&
    isDistintivoAmbiental(profile.distintivo_ambiental)
  ) {
    lineas.push({
      label: "Distintivo ambiental",
      valor: DISTINTIVO_AMBIENTAL_LABELS[profile.distintivo_ambiental],
    });
  }
  return lineas;
}

/**
 * Ficha de un viaje publicado por el conductor:
 * tipo, marca/modelo y matrícula. Sin año ni distintivo.
 */
export function datosVehiculoFichaPublicacion(profile: {
  vehiculo_tipo?: string | null;
  vehiculo_marca?: string | null;
  vehiculo_modelo?: string | null;
  vehiculo_matricula?: string | null;
}): { label: string; valor: string }[] {
  const lineas: { label: string; valor: string }[] = [];
  if (profile.vehiculo_tipo && isTipoVehiculo(profile.vehiculo_tipo)) {
    lineas.push({
      label: "Tipo de vehículo",
      valor: TIPO_VEHICULO_LABELS[profile.vehiculo_tipo],
    });
  }
  const marca = profile.vehiculo_marca?.trim() ?? "";
  const modelo = profile.vehiculo_modelo?.trim() ?? "";
  const marcaModelo = [marca, modelo].filter(Boolean).join(" ");
  if (marcaModelo) {
    lineas.push({ label: "Marca y modelo", valor: marcaModelo });
  }
  const matricula = normalizarMatricula(profile.vehiculo_matricula ?? "");
  if (matricula) {
    lineas.push({ label: "Matrícula", valor: matricula });
  }
  return lineas;
}
