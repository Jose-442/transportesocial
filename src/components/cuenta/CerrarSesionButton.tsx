"use client";

import { Button } from "@/components/ui/Button";
import { CUENTA_BTN_SECONDARY } from "@/components/cuenta/cuenta-ui";
import { cerrarSesionCliente } from "@/lib/cerrar-sesion-cliente";

export function CerrarSesionButton() {
  return (
    <Button
      type="button"
      variant="secondary"
      fullWidth
      className={CUENTA_BTN_SECONDARY}
      onClick={() => {
        void cerrarSesionCliente();
      }}
    >
      Cerrar sesión
    </Button>
  );
}
