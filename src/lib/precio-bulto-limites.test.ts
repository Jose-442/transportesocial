import { describe, expect, it } from "vitest";
import {
  errorSiPrecioBultoFueraDeRango,
  netoMaximoDesdePublicado,
  rangoPrecioVisibleBulto,
  sugerirNetoTamanoInferior,
  tamanosPermitidosParaVehiculo,
  TECHO_XXL_PENINSULA_EUR,
} from "@/lib/precio-bulto-limites";
import { calcPrecioConComision } from "@/lib/pricing";

describe("rangoPrecioVisibleBulto", () => {
  it("Jaén–Zaragoza ~680 km furgón XXL queda bajo 500 €", () => {
    const rango = rangoPrecioVisibleBulto({
      tamano: "XXL (Mudanza completa)",
      km: 680,
      tipoVehiculo: "furgon_grande",
    });
    expect(rango).not.toBeNull();
    expect(rango!.maxVisible).toBeLessThanOrEqual(TECHO_XXL_PENINSULA_EUR);
    expect(rango!.maxVisible).toBeLessThan(1359);
    expect(rango!.minVisible).toBeGreaterThanOrEqual(136); // 680*0.20
  });

  it("coche no ofrece XXL", () => {
    expect(tamanosPermitidosParaVehiculo("coche")).toEqual([
      "Pequeño (Maleta)",
    ]);
  });

  it("multiplicador solo sube el máximo", () => {
    const base = rangoPrecioVisibleBulto({
      tamano: "Medio (Frigorífico estándar)",
      km: 100,
      tipoVehiculo: "coche",
    });
    // coche no llega a Medio
    expect(tamanosPermitidosParaVehiculo("coche")).not.toContain(
      "Medio (Frigorífico estándar)"
    );
    const mono = rangoPrecioVisibleBulto({
      tamano: "Medio (Frigorífico estándar)",
      km: 100,
      tipoVehiculo: "monovolumen",
    });
    expect(mono!.minVisible).toBe(8); // 100*0.08
    expect(mono!.maxVisible).toBeGreaterThanOrEqual(24); // 100*0.22*1.05
  });
});

describe("netoMaximoDesdePublicado", () => {
  it("el bruto del neto máximo no supera el tope", () => {
    const tope = 100;
    const neto = netoMaximoDesdePublicado(tope);
    expect(calcPrecioConComision(neto)).toBeLessThanOrEqual(tope);
    expect(calcPrecioConComision(neto + 1)).toBeGreaterThan(tope);
  });
});

describe("errorSiPrecioBultoFueraDeRango", () => {
  it("bloquea 1359 € en XXL furgón 680 km", () => {
    const err = errorSiPrecioBultoFueraDeRango({
      tamano: "XXL (Mudanza completa)",
      km: 680,
      precioVisible: 1359.36,
      tipoVehiculo: "furgon_grande",
    });
    expect(err).toMatch(/demasiado alto/);
    expect(err).toMatch(/App de economia colaborativa/);
    expect(err).toMatch(/Precio máx\. estimado/);
  });

  it("aviso distinto si el precio es demasiado bajo", () => {
    const err = errorSiPrecioBultoFueraDeRango({
      tamano: "Medio (Frigorífico estándar)",
      km: 235,
      precioVisible: 10,
      tipoVehiculo: "furgon_grande",
    });
    expect(err).toMatch(/^Precio mínimo:/i);
    expect(err).not.toMatch(/economia colaborativa/i);
  });
});

describe("sugerirNetoTamanoInferior", () => {
  it("propone maleta más barata que XXL", () => {
    const s = sugerirNetoTamanoInferior({
      netoMayor: 400,
      tamanoMayor: "XXL (Mudanza completa)",
      tamanoInferior: "Pequeño (Maleta)",
    });
    expect(s).not.toBeNull();
    expect(s!).toBeLessThan(400);
    expect(s!).toBeGreaterThan(0);
  });
});
