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
  // En un móvil compartido: quitar el aviso push de esta cuenta.
  try {
    const { unsubscribeUserFromPush } = await import("@/lib/push/browser");
    await unsubscribeUserFromPush();
  } catch {
    // Sin push o sin permiso
  }
  await cerrarSesion();
}
