export const AVISO_ESPACIO_CONTRASENA =
  "Hay un espacio al principio o al final de la contraseña.";

export const MINIMO_CONTRASENA = 6;

export const AVISO_MINIMO_CONTRASENA = "mínimo 6 caracteres";

/** Si hay un espacio pegado al borde, hay que decirlo. No se quita solo. */
export function avisoEspacioContrasena(valor: string): string | null {
  if (valor !== valor.trim()) return AVISO_ESPACIO_CONTRASENA;
  return null;
}

/** Si ya escribió algo y no llega a 6, solo este aviso. Vacía no cuenta aquí. */
export function avisoMinimoContrasena(valor: string): string | null {
  if (valor.length > 0 && valor.length < MINIMO_CONTRASENA) {
    return AVISO_MINIMO_CONTRASENA;
  }
  return null;
}
