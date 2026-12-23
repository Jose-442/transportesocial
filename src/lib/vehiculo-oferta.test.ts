import { describe, expect, it } from "vitest";
import { errorOfertaSegunVehiculo } from "@/lib/vehiculo-oferta";

describe("errorOfertaSegunVehiculo", () => {
  it("la bici no publica carretera", () => {
    expect(
      errorOfertaSegunVehiculo({
        tipoVehiculo: "bici",
        enCiudad: false,
        conPasajeros: false,
        plazas: 0,
        tamanosBulto: ["Pequeño (Maleta)"],
      })
    ).toMatch(/ciudad/);
  });

  it("la bici no ofrece plazas", () => {
    expect(
      errorOfertaSegunVehiculo({
        tipoVehiculo: "bici",
        enCiudad: true,
        conPasajeros: true,
        plazas: 1,
      })
    ).toMatch(/paquetes/);
  });

  it("la moto no ofrece 2 plazas", () => {
    expect(
      errorOfertaSegunVehiculo({
        tipoVehiculo: "moto",
        enCiudad: false,
        conPasajeros: true,
        plazas: 2,
      })
    ).toMatch(/1 plaza/);
  });

  it("el coche puede ofrecer más de 3 plazas", () => {
    expect(
      errorOfertaSegunVehiculo({
        tipoVehiculo: "coche",
        enCiudad: false,
        conPasajeros: true,
        plazas: 7,
      })
    ).toBeNull();
  });

  it("el coche no ofrece un número de plazas que no cabe en la web", () => {
    expect(
      errorOfertaSegunVehiculo({
        tipoVehiculo: "coche",
        enCiudad: false,
        conPasajeros: true,
        plazas: 32768,
      })
    ).toMatch(/plazas/);
  });
});
