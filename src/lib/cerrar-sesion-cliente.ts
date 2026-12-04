"use client";

import { cerrarSesion } from "@/actions/auth";
import { clearAllFormDrafts, CUENTA_ID_KEY } from "@/lib/form-draft";

/** Cierra sesión y borra borradores del navegador (al volver de Stripe no se tocan). */
export async function cerrarSesionCliente() {
  try {
    clearAllFormDrafts();
    localStorage.removeItem(CUENTA_ID_KEY);
  } catch {
    // localStorage no disponible
  }
  await cerrarSesion();
}
