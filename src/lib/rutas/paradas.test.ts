import { describe, expect, it } from "vitest";
import { combineDateAndTime } from "@/lib/datetime-form";
import {
  esBusquedaDeTramo,
  esTramoElegido,
  hayCoincidenciaBajaYSube,
  prepararParadasParaGuardar,
  puntosRuta,
  rutaCubreTrayecto,
} from "@/lib/rutas/paradas";

describe("puntosRuta", () => {
  it("ordena paradas entre salida y destino", () => {
    expect(
      puntosRuta("Madrid (Madrid)", "Barcelona (Barcelona)", [
        { orden: 2, municipio: "Lleida (Lleida)" },
        { orden: 1, municipio: "Zaragoza (Zaragoza)" },
      ])
    ).toEqual([
      "Madrid (Madrid)",
      "Zaragoza (Zaragoza)",
      "Lleida (Lleida)",
      "Barcelona (Barcelona)",
    ]);
  });
});

describe("rutaCubreTrayecto", () => {
  const puntos = [
    "Madrid (Madrid)",
    "Zaragoza (Zaragoza)",
    "Lleida (Lleida)",
    "Barcelona (Barcelona)",
  ];

  it("encuentra un tramo intermedio", () => {
    expect(
      rutaCubreTrayecto(puntos, "Zaragoza", "Lleida")
    ).toBe(true);
  });

  it("encuentra desde el origen hasta una parada", () => {
    expect(rutaCubreTrayecto(puntos, "Madrid", "Zaragoza")).toBe(true);
  });

  it("encuentra de una parada al destino", () => {
    expect(rutaCubreTrayecto(puntos, "Zaragoza", "Barcelona")).toBe(true);
  });

  it("no acepta el sentido contrario", () => {
    expect(rutaCubreTrayecto(puntos, "Barcelona", "Madrid")).toBe(false);
  });

  it("no acepta un destino que no está en la ruta", () => {
    expect(rutaCubreTrayecto(puntos, "Madrid", "Valencia")).toBe(false);
  });
});

describe("esBusquedaDeTramo", () => {
  const ruta = {
    origen: "Madrid (Madrid)",
    destino: "Barcelona (Barcelona)",
  };
  const paradas = [{ orden: 1, municipio: "Zaragoza (Zaragoza)" }];

  it("marca tramo si no son los extremos del anuncio", () => {
    expect(
      esBusquedaDeTramo(ruta, paradas, "Zaragoza", "Barcelona")
    ).toBe(true);
  });

  it("no marca tramo si busca exactamente el anuncio", () => {
    expect(
      esBusquedaDeTramo(ruta, paradas, "Madrid", "Barcelona")
    ).toBe(false);
  });
});

describe("prepararParadasParaGuardar", () => {
  const ctx = {
    origen: "Madrid (Madrid)",
    destino: "Barcelona (Barcelona)",
    fechaSalida: "2026-11-20",
    horaSalida: "08:00",
  };

  it("acepta sin paradas", () => {
    expect(prepararParadasParaGuardar([], ctx)).toEqual({
      ok: true,
      paradas: [],
    });
  });

  it("exige municipio y hora juntos", () => {
    const r = prepararParadasParaGuardar(
      [{ municipio: "Zaragoza", hora: "" }],
      ctx
    );
    expect(r.ok).toBe(false);
  });

  it("rechaza la misma hora que la salida", () => {
    const r = prepararParadasParaGuardar(
      [{ municipio: "Zaragoza", hora: "08:00" }],
      ctx
    );
    expect(r.ok).toBe(false);
  });

  it("guarda una parada válida", () => {
    const r = prepararParadasParaGuardar(
      [{ municipio: "Zaragoza", hora: "11:00" }],
      ctx
    );
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.paradas).toHaveLength(1);
    expect(r.paradas[0].orden).toBe(1);
    expect(r.paradas[0].municipio).toContain("Zaragoza");
  });

  it("acepta parada después de medianoche", () => {
    const r = prepararParadasParaGuardar(
      [{ municipio: "Zaragoza", hora: "01:00" }],
      {
        ...ctx,
        horaSalida: "22:00",
      }
    );
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.paradas).toHaveLength(1);
    const paso = new Date(r.paradas[0].hora_paso).getTime();
    const salidaIso = combineDateAndTime("2026-11-20", "22:00");
    expect(salidaIso).toBeTruthy();
    expect(paso).toBeGreaterThan(new Date(salidaIso!).getTime());
  });
});

describe("esTramoElegido", () => {
  const puntos = [
    "Madrid (Madrid)",
    "Zaragoza (Zaragoza)",
    "Lleida (Lleida)",
    "Barcelona (Barcelona)",
  ];

  it("punta a punta no es tramo", () => {
    expect(
      esTramoElegido(puntos, "Madrid (Madrid)", "Barcelona (Barcelona)")
    ).toBe(false);
  });

  it("parte del recorrido sí es tramo", () => {
    expect(
      esTramoElegido(puntos, "Zaragoza (Zaragoza)", "Lleida (Lleida)")
    ).toBe(true);
  });
});

describe("hayCoincidenciaBajaYSube", () => {
  const puntos = [
    "Madrid (Madrid)",
    "Zaragoza (Zaragoza)",
    "Lleida (Lleida)",
    "Barcelona (Barcelona)",
  ];

  it("un solo tramo no basta", () => {
    expect(
      hayCoincidenciaBajaYSube(puntos, [
        {
          es_tramo: true,
          tramo_origen: "Madrid (Madrid)",
          tramo_destino: "Zaragoza (Zaragoza)",
          estado: "confirmada",
        },
      ])
    ).toBe(false);
  });

  it("dos tramos encadenados sí", () => {
    expect(
      hayCoincidenciaBajaYSube(puntos, [
        {
          es_tramo: true,
          tramo_origen: "Madrid (Madrid)",
          tramo_destino: "Zaragoza (Zaragoza)",
          estado: "confirmada",
        },
        {
          es_tramo: true,
          tramo_origen: "Zaragoza (Zaragoza)",
          tramo_destino: "Barcelona (Barcelona)",
          estado: "pendiente_aprobacion",
        },
      ])
    ).toBe(true);
  });

  it("dos tramos que se solapan no", () => {
    expect(
      hayCoincidenciaBajaYSube(puntos, [
        {
          es_tramo: true,
          tramo_origen: "Madrid (Madrid)",
          tramo_destino: "Lleida (Lleida)",
          estado: "confirmada",
        },
        {
          es_tramo: true,
          tramo_origen: "Zaragoza (Zaragoza)",
          tramo_destino: "Barcelona (Barcelona)",
          estado: "confirmada",
        },
      ])
    ).toBe(false);
  });
});
