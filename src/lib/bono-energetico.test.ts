import { describe, expect, it } from "vitest";
import {
  caeOficialPosible,
  eurosBonoCuenta,
  kwhEstimadosPasajero,
  puntosDelBono,
} from "@/lib/bono-energetico";
import { parteDescuentoBono } from "@/lib/bono-descuento";
import { bonosEurosEnabled } from "@/lib/bonos-euros-flag";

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

  it("paga euros por cuenta solo si cumple turismo, provincias y 150 km", () => {
    expect(
      eurosBonoCuenta({
        km: 149,
        vehiculoTipo: "coche",
        origen: "Burgos (Burgos)",
        destino: "Madrid (Madrid)",
      })
    ).toBe(0);
    expect(
      eurosBonoCuenta({
        km: 150,
        vehiculoTipo: "coche",
        origen: "Burgos (Burgos)",
        destino: "Madrid (Madrid)",
      })
    ).toBe(3);
    expect(
      eurosBonoCuenta({
        km: 250,
        vehiculoTipo: "monovolumen",
        origen: "Burgos (Burgos)",
        destino: "Madrid (Madrid)",
      })
    ).toBe(3);
    expect(
      eurosBonoCuenta({
        km: 300,
        vehiculoTipo: "coche",
        origen: "Burgos (Burgos)",
        destino: "Madrid (Madrid)",
      })
    ).toBe(5);
    expect(
      eurosBonoCuenta({
        km: 500,
        vehiculoTipo: "coche",
        origen: "Burgos (Burgos)",
        destino: "Madrid (Madrid)",
      })
    ).toBe(8);
    expect(
      eurosBonoCuenta({
        km: 250,
        vehiculoTipo: "furgoneta_pequena",
        origen: "Burgos (Burgos)",
        destino: "Madrid (Madrid)",
      })
    ).toBe(0);
    expect(
      eurosBonoCuenta({
        km: 250,
        vehiculoTipo: "coche",
        origen: "Lerma (Burgos)",
        destino: "Aranda de Duero (Burgos)",
      })
    ).toBe(0);
  });

  it("los euros al público solo se encienden con la variable en true", () => {
    const antes = process.env.BONOS_EUROS_ENABLED;
    delete process.env.BONOS_EUROS_ENABLED;
    expect(bonosEurosEnabled()).toBe(false);
    process.env.BONOS_EUROS_ENABLED = "false";
    expect(bonosEurosEnabled()).toBe(false);
    process.env.BONOS_EUROS_ENABLED = "true";
    expect(bonosEurosEnabled()).toBe(true);
    if (antes == null) delete process.env.BONOS_EUROS_ENABLED;
    else process.env.BONOS_EUROS_ENABLED = antes;
  });

  it("el descuento del pasajero no baja del precio del conductor", () => {
    expect(parteDescuentoBono(8, 59, 50)).toBe(8);
    expect(parteDescuentoBono(8, 53, 50)).toBe(3);
    expect(parteDescuentoBono(8, 50, 50)).toBe(0);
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
