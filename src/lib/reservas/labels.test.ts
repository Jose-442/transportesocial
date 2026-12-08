import { describe, expect, it } from "vitest";
import {
  chatPermitido,
  estadoSiCanceloQuienReservo,
  estadoSiPagoNoCompletado,
  fraseQueHasReservado,
  fraseQueIncluyeReservas,
  resumenChatViaje,
  textoDescripcionBulto,
} from "@/lib/reservas/labels";
import { MOTIVO_CANCELACION_CLIENTE } from "@/lib/reservas/segunda-cancelacion";

describe("textoDescripcionBulto", () => {
  it("guarda el texto si lo escriben", () => {
    expect(textoDescripcionBulto("  frágil  ")).toBe("frágil");
  });

  it("si no hay texto, guarda bulto", () => {
    expect(textoDescripcionBulto("")).toBe("bulto");
    expect(textoDescripcionBulto("   ")).toBe("bulto");
  });
});

describe("fraseQueHasReservado", () => {
  it("una plaza no dice bulto", () => {
    expect(
      fraseQueHasReservado({
        tipo: "capacidad_extra",
        bulto_descripcion: "Plaza de acompañante (×1)",
        cantidad: 1,
      })
    ).toBe("Has reservado espacio para 1 plaza");
  });

  it("varias plazas", () => {
    expect(
      fraseQueHasReservado({
        tipo: "capacidad_extra",
        bulto_descripcion: "Plazas de acompañante (×2)",
        cantidad: 2,
      })
    ).toBe("Has reservado espacio para 2 plazas");
  });

  it("el porte del bulto", () => {
    expect(
      fraseQueHasReservado({
        tipo: "ruta_directa",
        bulto_descripcion: "lavadora",
        cantidad: 1,
      })
    ).toBe("Has reservado espacio para 1 bulto");
  });

  it("bulto y plaza en una sola frase", () => {
    expect(
      fraseQueHasReservado(
        [
          {
            tipo: "ruta_directa",
            bulto_descripcion: "lavadora",
            cantidad: 1,
          },
          {
            tipo: "capacidad_extra",
            bulto_descripcion: "Plaza de acompañante (×1)",
            cantidad: 1,
          },
        ]
      )
    ).toBe("Has reservado espacio para 1 bulto y 1 plaza");
  });

  it("el conductor ve el nombre, lo reservado y las plazas que le quedan", () => {
    expect(
      fraseQueHasReservado(
        [
          {
            tipo: "ruta_directa",
            bulto_descripcion: "maleta",
            cantidad: 1,
          },
          {
            tipo: "capacidad_extra",
            bulto_descripcion: "Plaza de acompañante (×1)",
            cantidad: 1,
          },
        ],
        { esCliente: false, nombreCliente: "Oto", plazasLibres: 2 }
      )
    ).toBe(
      "Oto ha reservado espacio para 1 bulto y 1 plaza, te queda libre 2 plazas"
    );
  });

  it("una plaza libre va en singular", () => {
    expect(
      fraseQueHasReservado(
        {
          tipo: "capacidad_extra",
          bulto_descripcion: "Plazas de acompañante (×2)",
          cantidad: 2,
        },
        { esCliente: false, nombreCliente: "Oto", plazasLibres: 1 }
      )
    ).toBe("Oto ha reservado espacio para 2 plazas, te queda libre 1 plaza");
  });

  it("oferta de bulto + plaza en la reserva del conductor", () => {
    expect(
      fraseQueHasReservado(
        {
          tipo: "bulto_oferta",
          bulto_descripcion: "lavadora",
          cantidad: 1,
        },
        { esCliente: false, nombreCliente: "Pat" }
      )
    ).toBe("Pat ha reservado espacio para 1 bulto y 1 plaza");
  });

  it("oferta solo bulto no inventa plazas", () => {
    expect(
      fraseQueHasReservado({
        tipo: "bulto_oferta",
        bulto_descripcion: "lavadora",
        cantidad: 0,
      })
    ).toBe("Has reservado espacio para 1 bulto");
  });
});

describe("fraseQueIncluyeReservas", () => {
  it("bulto y plaza juntos", () => {
    expect(
      fraseQueIncluyeReservas([
        {
          tipo: "ruta_directa",
          bulto_descripcion: "lavadora",
          cantidad: 1,
        },
        {
          tipo: "capacidad_extra",
          bulto_descripcion: "Plaza de acompañante (×1)",
          cantidad: 1,
        },
      ])
    ).toBe("Reserva para 1 bulto y 1 plaza");
  });

  it("bulto_oferta con plazas", () => {
    expect(
      fraseQueIncluyeReservas([
        {
          tipo: "bulto_oferta",
          bulto_descripcion: "lavadora",
          cantidad: 1,
        },
      ])
    ).toBe("Reserva para 1 bulto y 1 plaza");
  });
});

describe("resumenChatViaje", () => {
  it("pone trayecto, bulto y plazas", () => {
    expect(
      resumenChatViaje(
        [
          {
            tipo: "ruta_directa",
            bulto_descripcion: "lavadora",
            cantidad: 1,
          },
          {
            tipo: "capacidad_extra",
            bulto_descripcion: "Plaza de acompañante (×2)",
            cantidad: 2,
          },
        ],
        { origen: "Burgos", destino: "Madrid" }
      )
    ).toBe("Burgos → Madrid, 1 bulto 2 plazas");
  });
});

describe("estadoSiPagoNoCompletado", () => {
  it("caducó sin pagar → Anulado, no Cancelado", () => {
    expect(
      estadoSiPagoNoCompletado({
        estado: "cancelado",
        motivo:
          "No se completó el pago a tiempo (unos 30 minutos). La plaza o el bulto vuelven a estar libres.",
      })
    ).toEqual({
      etiqueta: "Anulado",
      aclaracion:
        "No se cobró nada. Pasó el tiempo de pago y la plaza o el bulto quedaron libres.",
    });
  });

  it("cancelación de persona → no es Anulado", () => {
    expect(
      estadoSiPagoNoCompletado({
        estado: "cancelado",
        motivo: MOTIVO_CANCELACION_CLIENTE,
      })
    ).toBeNull();
  });
});

describe("estadoSiCanceloQuienReservo", () => {
  it("si canceló quien reservó, el viaje sigue publicado", () => {
    expect(
      estadoSiCanceloQuienReservo({
        estado: "cancelado",
        motivo: MOTIVO_CANCELACION_CLIENTE,
        esCliente: false,
        nombreCliente: "Tir",
      })
    ).toEqual({
      etiqueta: "Cancelado solo para Tir",
      aclaracion: "El viaje sigue publicado.",
    });
  });

  it("quien reservó lo ve como cancelado solo para él, sin lo del viaje publicado", () => {
    expect(
      estadoSiCanceloQuienReservo({
        estado: "cancelado",
        motivo: MOTIVO_CANCELACION_CLIENTE,
        esCliente: true,
        nombreCliente: "Tir",
      })
    ).toEqual({
      etiqueta: "Cancelado solo para ti",
      aclaracion: "",
    });
  });

  it("si canceló el conductor, el estado sigue siendo el de la reserva", () => {
    expect(
      estadoSiCanceloQuienReservo({
        estado: "cancelado",
        motivo: "Cancelada por el conductor.",
        esCliente: false,
        nombreCliente: "Tir",
      })
    ).toBeNull();
  });
});

describe("chatPermitido", () => {
  it("el chat se abre cuando la reserva está confirmada", () => {
    expect(chatPermitido("pendiente_pago")).toBe(false);
    expect(chatPermitido("pendiente_aprobacion")).toBe(false);
    expect(chatPermitido("cancelado")).toBe(false);
    expect(chatPermitido("confirmada")).toBe(true);
    expect(chatPermitido("en_transito")).toBe(true);
    expect(chatPermitido("entregado")).toBe(true);
    expect(chatPermitido("disputa")).toBe(true);
  });
});
