import { calcPrecioConComision } from "@/lib/pricing";
import {
  MENSAJE_PRECIO_ENTERO,
  precioEntero,
} from "@/lib/precio-minimo";

/** Texto que pidió el conductor para la casilla y el apartado. */
export const TEXTO_SOBRE = "Sobre o cajita muy pequeña";

/** Frase de la casilla al publicar. La escribió José. */
export const FRASE_SOBRE_PUBLICAR =
  "¿Tienes hueco para sobre o cajita pequeña? este tipo de porte lleva su propio precio aparte (lleva las que quieras).";

/** Tope alto: el sobre no se agota ni marca el viaje lleno. */
export const PLAZAS_OFERTA_SOBRE = 1000;

export type SobrePublicado = {
  activo: boolean;
  neto: number | null;
  publicado: number | null;
};

export function leerSobreDelFormulario(formData: FormData): SobrePublicado {
  const activo =
    String(formData.get("lleva_sobre") ?? "").trim() === "1" ||
    String(formData.get("lleva_sobre") ?? "").trim() === "on";
  if (!activo) return { activo: false, neto: null, publicado: null };
  const neto = precioEntero(formData.get("precio_neto_sobre"));
  if (neto == null) return { activo: true, neto: null, publicado: null };
  return {
    activo: true,
    neto,
    publicado: calcPrecioConComision(neto),
  };
}

export function errorSobreSinPrecio(sobre: SobrePublicado): string | null {
  if (!sobre.activo) return null;
  if (sobre.neto == null || sobre.publicado == null) return MENSAJE_PRECIO_ENTERO;
  return null;
}

export function esOfertaSobre(tipo: string | null | undefined): boolean {
  return tipo === "sobre";
}
