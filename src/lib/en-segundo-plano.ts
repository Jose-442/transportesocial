import "server-only";
import { after } from "next/server";

/**
 * Correos y push sin hacer esperar al usuario. Con `void` a secas, Vercel puede
 * cortar la función al responder y el envío se pierde sin error; `after` lo deja terminar.
 */
export function enSegundoPlano(etiqueta: string, tarea: () => Promise<unknown>): void {
  const ejecutar = () =>
    tarea().catch((err) => {
      console.error(`[${etiqueta}]`, err);
    });
  try {
    after(ejecutar);
  } catch {
    // Fuera de una petición (tests, scripts): no hay `after`.
    void ejecutar();
  }
}
