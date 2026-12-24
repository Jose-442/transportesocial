import {
  extractDateFromDatetime,
  extractTimeFromDatetime,
} from "@/lib/datetime-form";
import { parseTipoOfertaRuta } from "@/lib/ruta-oferta";

export function loadDraft<T>(key: string): T | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export function saveDraft<T>(key: string, data: T) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch {
    // Sin espacio: no bloqueamos el formulario.
  }
}

export function clearDraft(key: string) {
  if (typeof window === "undefined") return;
  localStorage.removeItem(key);
}

const DRAFT_PREFIX = "transporte-social-";
export const CUENTA_ID_KEY = "transporte-social-cuenta-id";
export const EDITAR_RESERVA_COOKIE = "transporte-social-editar-reserva";

/** Borra borradores del navegador (no se mezclan entre cuentas). */
export function clearAllFormDrafts() {
  if (typeof window === "undefined") return;
  const locales: string[] = [];
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (
      k &&
      k.startsWith(DRAFT_PREFIX) &&
      k !== CUENTA_ID_KEY &&
      k !== "transporte-social-cookie-consent"
    ) {
      locales.push(k);
    }
  }
  for (const k of locales) localStorage.removeItem(k);

  const sesion: string[] = [];
  for (let i = 0; i < sessionStorage.length; i++) {
    const k = sessionStorage.key(i);
    if (k && k.startsWith(DRAFT_PREFIX)) sesion.push(k);
  }
  for (const k of sesion) sessionStorage.removeItem(k);
}

/** Borradores hechos sin sesión pasan a la cuenta que acaba de entrar. */
function reclamarBorradoresInvitado(uid: string) {
  if (typeof window === "undefined" || !uid) return;
  const keys: string[] = [];
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (
      k &&
      k.startsWith(DRAFT_PREFIX) &&
      k !== CUENTA_ID_KEY &&
      k !== "transporte-social-cookie-consent"
    ) {
      keys.push(k);
    }
  }
  for (const k of keys) {
    try {
      const raw = JSON.parse(localStorage.getItem(k) ?? "null");
      if (!raw || typeof raw !== "object") continue;
      const draftUid = String((raw as { _uid?: string })._uid ?? "");
      if (draftUid === "") {
        localStorage.setItem(k, JSON.stringify({ ...raw, _uid: uid }));
      }
    } catch {
      // Ignorar entradas corruptas.
    }
  }
}

export function syncBorradoresConCuenta(userId: string | null) {
  if (typeof window === "undefined") return;
  const last = localStorage.getItem(CUENTA_ID_KEY) ?? "";
  const uid = userId ?? "";

  if (last && uid && last !== uid) {
    // Cambio de una cuenta real a otra: no mezclar.
    clearAllFormDrafts();
  } else if (!last && uid) {
    // Invitado → registro/entrada: conservar lo rellenado y asignarlo a la cuenta.
    reclamarBorradoresInvitado(uid);
  }
  // Si uid viene vacío un momento (p. ej. al volver de Stripe), NO borramos
  // borradores ni la cuenta guardada: eso vaciaba el formulario de publicar.

  if (uid) {
    localStorage.setItem(CUENTA_ID_KEY, uid);
  }
}

type DraftConUid<T> = T & { _uid?: string };

export function borradorEsDeCuenta(raw: unknown, uid: string): boolean {
  if (!raw || typeof raw !== "object") return false;
  const draftUid = String((raw as { _uid?: string })._uid ?? "");
  if (uid) {
    // Misma cuenta, o borrador de invitado aún no reclamado.
    return draftUid === uid || draftUid === "";
  }
  return draftUid === "";
}

export function loadOwnedDraft<T extends object>(
  key: string,
  uid: string
): T | null {
  const raw = loadDraft<DraftConUid<T> | null>(key);
  if (!raw || typeof raw !== "object") return null;
  if (!borradorEsDeCuenta(raw, uid)) {
    // Sin uid aún (vuelta de Stripe): no borrar el borrador de la cuenta.
    if (!uid) return null;
    clearDraft(key);
    return null;
  }
  const rest = { ...raw };
  delete rest._uid;
  return rest as T;
}

export function saveOwnedDraft<T extends object>(
  key: string,
  data: T,
  uid: string
) {
  // No pisar un borrador con viaje por un formulario vacío momentáneo
  // (pasa al rematar la página tras Stripe o al remount).
  if (key === "transporte-social-nueva-ruta-draft") {
    const nuevo = data as { origen?: string; destino?: string };
    const vacioNuevo =
      !String(nuevo.origen ?? "").trim() && !String(nuevo.destino ?? "").trim();
    if (vacioNuevo) {
      const existing = loadDraft<{ origen?: string; destino?: string }>(key);
      if (
        existing &&
        (String(existing.origen ?? "").trim() ||
          String(existing.destino ?? "").trim())
      ) {
        return;
      }
    }
  }
  saveDraft(key, { ...data, _uid: uid });
}

export const DRAFT_KEYS = {
  login: "transporte-social-login-draft",
  nuevaRuta: "transporte-social-nueva-ruta-draft",
  nuevaCiudad: "transporte-social-nueva-ciudad-draft",
  filtrosViajes: "transporte-social-filtros-viajes-draft",
  filtrosBultos: "transporte-social-filtros-bultos-draft",
  recuperar: "transporte-social-recuperar-draft",
  editarNombre: "transporte-social-editar-nombre-draft",
  editarSobreTi: "transporte-social-editar-sobre-ti-draft",
  editarVehiculo: "transporte-social-editar-vehiculo-draft",
  editarIdentidad: "transporte-social-editar-identidad-draft",
  reservarRuta: (rutaId: string) =>
    `transporte-social-reservar-ruta-draft-${rutaId}`,
  capacidad: (rutaId: string) => `transporte-social-capacidad-draft-${rutaId}`,
  disputa: (reservaId: string) =>
    `transporte-social-disputa-draft-${reservaId}`,
  versionDisputa: (reservaId: string) =>
    `transporte-social-version-disputa-draft-${reservaId}`,
  resena: (reservaId: string) => `transporte-social-resena-draft-${reservaId}`,
  reservaCapacidad: (rutaId: string) =>
    `transporte-social-reserva-capacidad-draft-${rutaId}`,
  chat: (reservaId: string) => `transporte-social-chat-draft-${reservaId}`,
} as const;

export type LoginDraft = {
  email: string;
};

export type ParadaRutaDraft = {
  municipio: string;
  hora: string;
};

export type NuevaRutaDraft = {
  origen: string;
  destino: string;
  fecha_salida: string;
  hora_salida: string;
  /** Paradas entre salida y destino (opcional, máx. 5). */
  paradas: ParadaRutaDraft[];
  tipo_oferta: import("@/lib/ruta-oferta").TipoOfertaRuta | "";
  espacio_tamano: string;
  espacio_detalle: string;
  plazas_acompanante: string;
  plazas_marcadas?: boolean;
  precio_neto_plaza: string;
  precio_neto: string;
  /** "" = sin marcar; "si" | "no" */
  acepta_mascotas: "" | "si" | "no";
  lleva_sobre: boolean;
  precio_neto_sobre: string;
};

export const EMPTY_NUEVA_RUTA_DRAFT: NuevaRutaDraft = {
  origen: "",
  destino: "",
  fecha_salida: "",
  hora_salida: "",
  paradas: [],
  tipo_oferta: "",
  espacio_tamano: "",
  espacio_detalle: "",
  plazas_acompanante: "",
  plazas_marcadas: false,
  precio_neto_plaza: "",
  precio_neto: "",
  acepta_mascotas: "",
  lleva_sobre: false,
  precio_neto_sobre: "",
};

function normalizeParadasDraft(raw: Record<string, unknown>): ParadaRutaDraft[] {
  const lista = Array.isArray(raw.paradas) ? raw.paradas : [];
  return lista
    .slice(0, 5)
    .map((item) => ({
      municipio: String(
        (item as { municipio?: unknown })?.municipio ?? ""
      ).trim(),
      hora: String((item as { hora?: unknown })?.hora ?? "").trim(),
    }))
    .filter((p) => p.municipio || p.hora);
}

/** El «1» antiguo se guardaba solo, aunque nadie lo hubiera marcado. */
function normalizePlazasAcompananteDraft(
  raw: Record<string, unknown>
): Pick<NuevaRutaDraft, "plazas_acompanante" | "plazas_marcadas"> {
  const p = String(raw.plazas_acompanante ?? "");
  const valid = p === "0" || /^[1-9]\d*$/.test(p) ? p : "";
  const marcadas = raw.plazas_marcadas === true;

  if (marcadas) {
    return {
      plazas_acompanante: valid,
      plazas_marcadas: valid !== "",
    };
  }

  if (valid === "0" || (valid !== "" && valid !== "1")) {
    return { plazas_acompanante: valid, plazas_marcadas: true };
  }

  if (valid === "1" && String(raw.precio_neto_plaza ?? "").trim() !== "") {
    return { plazas_acompanante: "1", plazas_marcadas: true };
  }

  return { plazas_acompanante: "", plazas_marcadas: false };
}

function inferTipoOfertaDraft(
  raw: Record<string, unknown>,
  plazas: string
): NuevaRutaDraft["tipo_oferta"] {
  const parsed = parseTipoOfertaRuta(raw.tipo_oferta);
  if (parsed) return parsed;

  const espacio = String(raw.espacio_tamano ?? "").trim();
  const hayPlazas = /^[1-9]\d*$/.test(plazas);
  if (espacio && hayPlazas) {
    return "bulto_y_pasajeros";
  }
  if (espacio) return "solo_bulto";
  if (hayPlazas) {
    return "solo_pasajeros";
  }
  return "";
}

/** Migra borradores antiguos que guardaban `fecha_llegada_prevista` como datetime-local. */
export function normalizeNuevaRutaDraft(
  raw: Record<string, unknown> | null | undefined
): NuevaRutaDraft {
  if (!raw) return { ...EMPTY_NUEVA_RUTA_DRAFT };

  const legacyDatetime = String(raw.fecha_llegada_prevista ?? "");
  const fecha_salida =
    String(raw.fecha_salida ?? "") ||
    extractDateFromDatetime(legacyDatetime);
  const hora_salida =
    String(raw.hora_salida ?? "") ||
    extractTimeFromDatetime(legacyDatetime);
  const plazas = normalizePlazasAcompananteDraft(raw);
  const tipo_oferta = inferTipoOfertaDraft(raw, plazas.plazas_acompanante);
  let plazas_acompanante = plazas.plazas_acompanante;
  let plazas_marcadas = plazas.plazas_marcadas;
  if (tipo_oferta === "solo_bulto") {
    plazas_acompanante = "0";
    plazas_marcadas = true;
  } else if (
    (tipo_oferta === "solo_pasajeros" || tipo_oferta === "bulto_y_pasajeros") &&
    plazas_acompanante === "0"
  ) {
    plazas_acompanante = "";
    plazas_marcadas = false;
  }

  const mascotasRaw = String(raw.acepta_mascotas ?? "");
  const acepta_mascotas =
    mascotasRaw === "si" || mascotasRaw === "no" ? mascotasRaw : "";

  return {
    origen: String(raw.origen ?? ""),
    destino: String(raw.destino ?? ""),
    fecha_salida,
    hora_salida,
    paradas: normalizeParadasDraft(raw),
    tipo_oferta,
    espacio_tamano: String(raw.espacio_tamano ?? ""),
    espacio_detalle: String(raw.espacio_detalle ?? ""),
    plazas_acompanante,
    plazas_marcadas,
    precio_neto_plaza: String(raw.precio_neto_plaza ?? ""),
    precio_neto: String(raw.precio_neto ?? ""),
    acepta_mascotas,
    lleva_sobre: raw.lleva_sobre === true || raw.lleva_sobre === "1",
    precio_neto_sobre: String(raw.precio_neto_sobre ?? ""),
  };
}
