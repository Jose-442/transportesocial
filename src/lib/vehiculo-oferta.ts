import {
  ERROR_BICI_SOLO_CIUDAD,
  ERROR_BICI_SOLO_PAQUETES,
  ERROR_MOTO_UNA_PLAZA,
  plazasMaximasVehiculo,
  plazasOfrecidasValidas,
  vehiculoPuedeCarretera,
} from "@/lib/vehiculo";
import { tamanosPermitidosParaVehiculo } from "@/lib/precio-bulto-limites";

/** Cortes al publicar o editar: bici solo ciudad y paquetes; moto, 1 plaza y bulto pequeño. */
export function errorOfertaSegunVehiculo(opts: {
  tipoVehiculo: string | null | undefined;
  enCiudad: boolean;
  conPasajeros: boolean;
  plazas: number;
  tamanosBulto?: string[];
}): string | null {
  const tipo = opts.tipoVehiculo ?? "";
  if (!vehiculoPuedeCarretera(tipo) && !opts.enCiudad) {
    return ERROR_BICI_SOLO_CIUDAD;
  }
  if (plazasMaximasVehiculo(tipo) === 0 && opts.conPasajeros) {
    return ERROR_BICI_SOLO_PAQUETES;
  }
  if (opts.conPasajeros && !plazasOfrecidasValidas(tipo, opts.plazas)) {
    return tipo === "moto"
      ? ERROR_MOTO_UNA_PLAZA
      : "Marca cuántas plazas ofreces.";
  }
  const permitidos = tamanosPermitidosParaVehiculo(tipo);
  for (const tamano of opts.tamanosBulto ?? []) {
    if (!tamano) continue;
    if (!permitidos.includes(tamano as (typeof permitidos)[number])) {
      return "Con tu tipo de vehículo no puedes ofrecer ese tamaño de bulto.";
    }
  }
  return null;
}
