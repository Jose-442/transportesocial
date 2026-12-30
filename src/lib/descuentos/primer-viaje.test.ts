import { describe, expect, it } from "vitest";
import {
  descuentoAplicableEur,
  descuentoPrimerViajeEur,
} from "@/lib/descuentos/primer-viaje";

describe("descuento del primer viaje", () => {
  it("no descuenta por debajo de 20 €", () => {
    expect(descuentoPrimerViajeEur(19.99)).toBe(0);
    expect(descuentoPrimerViajeEur(20)).toBe(2);
  });

  it("reparte los tramos en el precio de la web", () => {
    expect(descuentoPrimerViajeEur(45)).toBe(2);
    expect(descuentoPrimerViajeEur(45.01)).toBe(3);
    expect(descuentoPrimerViajeEur(100)).toBe(3);
    expect(descuentoPrimerViajeEur(100.01)).toBe(5);
  });

  it("no deja el cobro por debajo del precio del conductor", () => {
    expect(descuentoAplicableEur(23.6, 20)).toBe(2);
    expect(descuentoAplicableEur(21, 20)).toBe(1);
    expect(descuentoAplicableEur(20, 20)).toBe(0);
  });
});
