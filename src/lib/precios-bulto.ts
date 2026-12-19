import { calcPrecioConComision } from "@/lib/pricing";
import { type EspacioOpcion } from "@/lib/espacio-opciones";
import { esEspacioOpcion, indiceTamano } from "@/lib/precio-bulto-limites";

export type PrecioBultoTamano = {
  tamano: EspacioOpcion;
  neto: number;
  publicado: number;
};

export function parsePreciosBulto(raw: unknown): PrecioBultoTamano[] {
  if (!Array.isArray(raw)) return [];
  const out: PrecioBultoTamano[] = [];
  for (const item of raw) {
    if (!item || typeof item !== "object") continue;
    const row = item as Record<string, unknown>;
    const tamano = String(row.tamano ?? "").trim();
    const neto = Number(row.neto);
    const publicado = Number(row.publicado);
    if (!esEspacioOpcion(tamano)) continue;
    if (!Number.isFinite(neto) || neto <= 0) continue;
    if (!Number.isFinite(publicado) || publicado <= 0) continue;
    out.push({ tamano, neto, publicado });
  }
  return out.sort((a, b) => indiceTamano(a.tamano) - indiceTamano(b.tamano));
}

export function construirPreciosBulto(
  pares: { tamano: string; neto: number }[]
): PrecioBultoTamano[] {
  const out: PrecioBultoTamano[] = [];
  for (const p of pares) {
    if (!esEspacioOpcion(p.tamano)) continue;
    if (!Number.isInteger(p.neto) || p.neto <= 0) continue;
    out.push({
      tamano: p.tamano,
      neto: p.neto,
      publicado: calcPrecioConComision(p.neto),
    });
  }
  return out.sort((a, b) => indiceTamano(a.tamano) - indiceTamano(b.tamano));
}

export function precioMinimoPublicado(
  precios: PrecioBultoTamano[]
): number | null {
  if (precios.length === 0) return null;
  return Math.min(...precios.map((p) => p.publicado));
}

export function precioMinimoNeto(precios: PrecioBultoTamano[]): number | null {
  if (precios.length === 0) return null;
  return Math.min(...precios.map((p) => p.neto));
}

export function tamanoMaximoOfrecido(
  precios: PrecioBultoTamano[]
): EspacioOpcion | null {
  if (precios.length === 0) return null;
  return precios.reduce(
    (max, p) => (indiceTamano(p.tamano) > indiceTamano(max) ? p.tamano : max),
    precios[0].tamano
  );
}

export function etiquetaDesdeBulto(
  precios: PrecioBultoTamano[] | null | undefined,
  precioUnicoPublicado: number | null | undefined
): { desde: boolean; importe: number } | null {
  const lista = precios && precios.length > 0 ? precios : null;
  if (lista && lista.length > 1) {
    const min = precioMinimoPublicado(lista);
    if (min == null) return null;
    return { desde: true, importe: min };
  }
  if (lista && lista.length === 1) {
    return { desde: false, importe: lista[0].publicado };
  }
  if (precioUnicoPublicado != null && Number(precioUnicoPublicado) > 0) {
    return { desde: false, importe: Number(precioUnicoPublicado) };
  }
  return null;
}
