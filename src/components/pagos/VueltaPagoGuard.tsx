"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { consumirVueltaPago, leerVueltaPago } from "@/lib/pago-vuelta";

/**
 * Si vuelves del banco a Mi cuenta / inicio, te manda a la reserva del pago.
 */
export function VueltaPagoGuard() {
  const pathname = usePathname();

  useEffect(() => {
    const pendiente = leerVueltaPago();
    if (!pendiente) return;

    const enReserva = pathname.startsWith("/reservas/");
    if (enReserva) {
      // Ya estás en una ficha de reserva: limpia el aviso.
      if (pathname === pendiente.split("?")[0]) {
        consumirVueltaPago();
      }
      return;
    }

    const sitiosTrampa =
      pathname === "/" ||
      pathname === "/cuenta" ||
      pathname.startsWith("/cuenta/") ||
      pathname === "/login";

    if (!sitiosTrampa) return;

    const destino = consumirVueltaPago();
    if (destino) {
      window.location.replace(destino);
    }
  }, [pathname]);

  return null;
}
