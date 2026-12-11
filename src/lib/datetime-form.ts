/** Combina año, mes y día en YYYY-MM-DD. */
export function formatDate(
  year: string,
  month: string,
  day: string
): string {
  if (!year || !month || !day) return "";
  return `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}`;
}

/** Separa YYYY-MM-DD (o solo YYYY-MM) en año, mes y día. */
export function parseDate(value: string): {
  year: string;
  month: string;
  day: string;
} {
  const match = value.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (match) return { year: match[1], month: match[2], day: match[3] };
  const soloMes = value.match(/^(\d{4})-(\d{2})$/);
  if (soloMes) return { year: soloMes[1], month: soloMes[2], day: "" };
  return { year: "", month: "", day: "" };
}

export function daysInMonth(year: number, month: number): number {
  if (!year || !month) return 31;
  return new Date(year, month, 0).getDate();
}

/** Año actual, o el siguiente si día/mes ya pasaron este año. */
export function resolveYearForMonthDay(month: string, day: string): string {
  const now = new Date();
  const currentYear = now.getFullYear();
  if (!month || !day) return String(currentYear);

  const m = parseInt(month, 10);
  const d = parseInt(day, 10);
  if (Number.isNaN(m) || Number.isNaN(d)) return String(currentYear);

  const candidate = new Date(currentYear, m - 1, d);
  const today = new Date(currentYear, now.getMonth(), now.getDate());
  if (candidate < today) return String(currentYear + 1);
  return String(currentYear);
}

export function formatDateFromMonthDay(month: string, day: string): string {
  if (!month) return "";
  // Solo mes: filtra ese mes entero (el día se elige después si hace falta).
  if (!day) {
    const year = resolveYearForMonthDay(month, "01");
    return `${year}-${month.padStart(2, "0")}`;
  }
  return formatDate(resolveYearForMonthDay(month, day), month, day);
}

/** Combina hora y minuto en HH:mm. */
export function formatTime(hour: string, minute: string): string {
  if (!hour || !minute) return "";
  return `${hour.padStart(2, "0")}:${minute.padStart(2, "0")}`;
}

/** Separa HH:mm en hora y minuto. */
export function parseTime(value: string): { hour: string; minute: string } {
  const [hour = "", minute = ""] = value.split(":");
  return { hour, minute: snapMinuteToQuarter(minute) };
}

/** Ajusta minutos al cuarto de hora más cercano (00, 15, 30, 45). */
export function snapMinuteToQuarter(minute: string): string {
  if (!minute) return "";
  const n = parseInt(minute, 10);
  if (Number.isNaN(n)) return "";
  const snapped = Math.min(45, Math.round(n / 15) * 15);
  return String(snapped).padStart(2, "0");
}

function minutosDeMadrid(instant: Date): number {
  const partes = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Madrid",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).formatToParts(instant);
  const n = (tipo: string) =>
    Number(partes.find((p) => p.type === tipo)?.value ?? "0");
  const comoUtc = Date.UTC(
    n("year"),
    n("month") - 1,
    n("day"),
    n("hour"),
    n("minute"),
    n("second")
  );
  return Math.round((comoUtc - instant.getTime()) / 60000);
}

/** Suma días a un YYYY-MM-DD de calendario. */
export function sumarDiasCalendario(date: string, dias: number): string | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !Number.isInteger(dias)) return null;
  const [y, m, d] = date.split("-").map(Number);
  const utc = Date.UTC(y, m - 1, d + dias);
  const out = new Date(utc);
  if (Number.isNaN(out.getTime())) return null;
  const yy = out.getUTCFullYear();
  const mm = String(out.getUTCMonth() + 1).padStart(2, "0");
  const dd = String(out.getUTCDate()).padStart(2, "0");
  return `${yy}-${mm}-${dd}`;
}

/** Día y hora tal como se eligen en España, aunque el servidor vaya en otra hora. */
export function combineDateAndTime(date: string, time: string): string | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^\d{2}:\d{2}$/.test(time)) return null;
  const pared = Date.parse(`${date}T${time}:00Z`);
  if (Number.isNaN(pared)) return null;
  const primero = minutosDeMadrid(new Date(pared));
  let instante = pared - primero * 60000;
  const ajuste = minutosDeMadrid(new Date(instante));
  if (ajuste !== primero) instante = pared - ajuste * 60000;
  const d = new Date(instante);
  if (Number.isNaN(d.getTime())) return null;
  return d.toISOString();
}

/**
 * Misma hora de reloj, pero si cae antes que el punto anterior
 * (p. ej. salida 23:00 y parada 01:00) pasa al día siguiente.
 */
export function combineDateAndTimeTrasAnterior(
  date: string,
  time: string,
  anteriorIso: string,
  maxDias = 2
): string | null {
  for (let d = 0; d <= maxDias; d++) {
    const fecha = d === 0 ? date : sumarDiasCalendario(date, d);
    if (!fecha) return null;
    const iso = combineDateAndTime(fecha, time);
    if (!iso) return null;
    if (new Date(iso).getTime() > new Date(anteriorIso).getTime()) return iso;
  }
  return null;
}

/** YYYY-MM-DD del instante en España. */
export function fechaEnMadrid(value: string): string {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  const partes = new Intl.DateTimeFormat("en-CA", {
    timeZone: ZONA_ESPANA,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(d);
  const y = partes.find((p) => p.type === "year")?.value ?? "";
  const m = partes.find((p) => p.type === "month")?.value ?? "";
  const day = partes.find((p) => p.type === "day")?.value ?? "";
  if (!y || !m || !day) return "";
  return `${y}-${m}-${day}`;
}

/** Hora de parada; si es otro día que la salida, añade «(+1 día)». */
export function formatHoraParadaEs(
  horaPaso: string,
  fechaSalida: string
): string {
  const hora = formatHoraEs(horaPaso);
  if (!hora) return "";
  const diaParada = fechaEnMadrid(horaPaso);
  const diaSalida = /^\d{4}-\d{2}-\d{2}$/.test(fechaSalida.trim())
    ? fechaSalida.trim().slice(0, 10)
    : fechaEnMadrid(fechaSalida);
  if (!diaParada || !diaSalida || diaParada === diaSalida) return hora;
  const a = Date.parse(`${diaSalida}T12:00:00Z`);
  const b = Date.parse(`${diaParada}T12:00:00Z`);
  if (Number.isNaN(a) || Number.isNaN(b) || b <= a) return hora;
  const dias = Math.round((b - a) / 86400000);
  if (dias === 1) return `${hora} (+1 día)`;
  if (dias > 1) return `${hora} (+${dias} días)`;
  return hora;
}

/** Hora HH:mm en España, para que el formulario coincida con el reloj del viaje. */
export function horaEnMadrid(value: string): string {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  const partes = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Madrid",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(d);
  const hour = partes.find((p) => p.type === "hour")?.value ?? "";
  const minute = snapMinuteToQuarter(
    partes.find((p) => p.type === "minute")?.value ?? ""
  );
  if (!hour || !minute) return "";
  return `${hour.padStart(2, "0")}:${minute}`;
}

/** Extrae hora HH:mm de un valor datetime-local o ISO guardado en borradores antiguos. */
export function extractTimeFromDatetime(value: string): string {
  if (!value) return "";
  if (/^\d{2}:\d{2}$/.test(value)) return value;
  const match = value.match(/T(\d{2}:\d{2})/);
  return match?.[1] ?? "";
}

/** Extrae fecha YYYY-MM-DD de un valor datetime-local o ISO. */
export function extractDateFromDatetime(value: string): string {
  if (!value) return "";
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
  const match = value.match(/^(\d{4}-\d{2}-\d{2})/);
  return match?.[1] ?? "";
}

const ZONA_ESPANA = "Europe/Madrid";

/** Hora HH:mm en España, también si la página se pinta en el servidor. */
export function formatHoraEs(value: string): string {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleTimeString("es-ES", {
    timeZone: ZONA_ESPANA,
    hour: "2-digit",
    minute: "2-digit",
  });
}

/**
 * Día corto dd/mm/aaaa en España.
 * Si solo viene YYYY-MM-DD, es ese día de calendario (no se corre al anterior).
 */
export function formatFechaCortaEs(value: string): string {
  const t = value.trim();
  const solo = t.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (solo) return `${solo[3]}/${solo[2]}/${solo[1]}`;
  const d = new Date(t);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("es-ES", {
    timeZone: ZONA_ESPANA,
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

/** Instante a mediodía UTC del día YYYY-MM-DD → mismo día civil en España. */
function diaCalendarioComoDate(yyyyMmDd: string): Date {
  const [y, m, d] = yyyyMmDd.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
}

export function formatFechaDiaEs(value: string): string {
  const t = value.trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(t)) {
    return diaCalendarioComoDate(t).toLocaleDateString("es-ES", {
      timeZone: ZONA_ESPANA,
      weekday: "long",
      day: "numeric",
      month: "long",
    });
  }
  const d = new Date(t);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleDateString("es-ES", {
    timeZone: ZONA_ESPANA,
    weekday: "long",
    day: "numeric",
    month: "long",
  });
}

/** Fecha en español; añade hora si el valor la trae de verdad. */
export function formatFechaHoraEs(value: string, hora?: string | null): string {
  const fecha = formatFechaDiaEs(value);
  if (hora && /^\d{2}:\d{2}$/.test(hora)) return `${fecha}, ${hora}`;
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return fecha;
  if (/^\d{4}-\d{2}-\d{2}$/.test(value.trim())) return fecha;
  const horaIso = formatHoraEs(value);
  if (!horaIso || horaIso === "00:00") return fecha;
  return `${fecha}, ${horaIso}`;
}
