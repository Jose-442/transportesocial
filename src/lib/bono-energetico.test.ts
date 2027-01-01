import { describe, expect, it } from "vitest";
import {
  caeOficialPosible,
  kwhEstimadosPasajero,
  puntosDelBono,
} from "@/lib/bono-energetico";

describe("bono energetico", () => {
  it("calcula kWh con 0,705 por km y plaza", () => {
    expect(kwhEstimadosPasajero(100, 1)).toBe(70.5);
    expect(kwhEstimadosPasajero(100, 2)).toBe(141);
    expect(kwhEstimadosPasajero(0, 1)).toBeNull();
    expect(kwhEstimadosPasajero(80, 0)).toBeNull();
  });

  it("marca CAE posible solo en turismo entre provincias de España", () => {
    expect(
      caeOficialPosible({
        enCiudad: false,
        origen: "Burgos (Burgos)",
        destino: "Madrid (Madrid)",
        vehiculoTipo: "coche",
        numPasajeros: 1,
      })
    ).toBe(true);

    expect(
      caeOficialPosible({
        enCiudad: false,
        origen: "Burgos (Burgos)",
        destino: "Madrid (Madrid)",
        vehiculoTipo: "furgoneta_pequena",
        numPasajeros: 1,
      })
    ).toBe(false);

    expect(
      caeOficialPosible({
        enCiudad: false,
        origen: "Burgos (Burgos)",
        destino: "Aranda de Duero (Burgos)",
        vehiculoTipo: "coche",
        numPasajeros: 1,
      })
    ).toBe(false);

    expect(
      caeOficialPosible({
        enCiudad: true,
        origen: "Burgos (Burgos)",
        destino: "Madrid (Madrid)",
        vehiculoTipo: "coche",
        numPasajeros: 1,
      })
    ).toBe(false);
  });

  it("en un tramo usa la subida y la bajada de esa reserva", () => {
    expect(
      puntosDelBono({
        origenRuta: "Burgos (Burgos)",
        destinoRuta: "Madrid (Madrid)",
        esTramo: true,
        tramoOrigen: "Lerma (Burgos)",
        tramoDestino: "Aranda de Duero (Burgos)",
      })
    ).toEqual({
      origen: "Lerma (Burgos)",
      destino: "Aranda de Duero (Burgos)",
    });
  });
});
