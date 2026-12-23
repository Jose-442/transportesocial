import { describe, expect, it } from "vitest";
import {
  AVISO_ESPACIO_CONTRASENA,
  AVISO_MINIMO_CONTRASENA,
  avisoEspacioContrasena,
  avisoMinimoContrasena,
} from "@/lib/contrasena";

describe("avisoEspacioContrasena", () => {
  it("avisa si hay un espacio al final", () => {
    expect(avisoEspacioContrasena("444444 ")).toBe(AVISO_ESPACIO_CONTRASENA);
  });

  it("avisa si hay un espacio al principio", () => {
    expect(avisoEspacioContrasena(" 444444")).toBe(AVISO_ESPACIO_CONTRASENA);
  });

  it("no avisa si el espacio está en medio", () => {
    expect(avisoEspacioContrasena("444 444")).toBeNull();
  });

  it("no avisa si no hay espacios de más", () => {
    expect(avisoEspacioContrasena("444444")).toBeNull();
  });
});

describe("avisoMinimoContrasena", () => {
  it("si hay menos de 6, solo dice el mínimo", () => {
    expect(avisoMinimoContrasena("1234")).toBe(AVISO_MINIMO_CONTRASENA);
    expect(avisoMinimoContrasena("12345")).toBe("mínimo 6 caracteres");
  });

  it("con 6 o más no avisa", () => {
    expect(avisoMinimoContrasena("123456")).toBeNull();
  });

  it("si está vacía no usa este aviso", () => {
    expect(avisoMinimoContrasena("")).toBeNull();
  });
});
