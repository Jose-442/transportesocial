import { describe, expect, it } from "vitest";
import { correoCuentaEliminada } from "@/lib/cuenta/ejecutar-eliminacion-usuario";

describe("correo de cuenta eliminada", () => {
  it("deja un correo distinto para cada cuenta", () => {
    const id = "11111111-1111-4111-8111-111111111111";
    expect(correoCuentaEliminada(id)).toBe(
      "cuenta-eliminada-11111111-1111-4111-8111-111111111111@example.invalid"
    );
  });
});
