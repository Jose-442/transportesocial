import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { confirmarMomentoBono } from "@/actions/bono-energetico";
import {
  ETIQUETA_ESTADO_BONO,
  esEstadoBono,
} from "@/lib/bono-energetico";

export function BonoConfirmacion({
  reservaId,
  estadoBono,
  km,
  kwh,
  bonoEur,
  yaSalida,
  yaLlegada,
  puedeSalida,
  puedeLlegada,
}: {
  reservaId: string;
  estadoBono: string;
  km: number | null;
  kwh: number | null;
  bonoEur?: number | null;
  yaSalida: boolean;
  yaLlegada: boolean;
  puedeSalida: boolean;
  puedeLlegada: boolean;
}) {
  const etiqueta = esEstadoBono(estadoBono)
    ? ETIQUETA_ESTADO_BONO[estadoBono]
    : estadoBono;

  return (
    <Card className="space-y-2">
      <h2 className="font-semibold text-zinc-900">Bono Energético</h2>
      <p className="text-sm text-zinc-700">
        Estado: <strong>{etiqueta}</strong>
      </p>
      {km != null && kwh != null ? (
        <p className="text-sm text-zinc-700">
          Ahorro estimado: {km} km · {kwh} kWh
          {bonoEur != null && bonoEur >= 0.01
            ? ` · ${bonoEur.toFixed(2).replace(".", ",")} €`
            : ""}
        </p>
      ) : (
        <p className="text-sm text-zinc-700">
          El ahorro estimado se calculará cuando se puedan medir los kilómetros.
        </p>
      )}
      {estadoBono === "pendiente" ? (
        <div className="space-y-2">
          {yaSalida ? (
            <p className="text-sm text-zinc-700">Salida confirmada.</p>
          ) : puedeSalida ? (
            <form action={confirmarMomentoBono.bind(null, reservaId, "salida")}>
              <Button type="submit" fullWidth>
                Confirmar salida
              </Button>
            </form>
          ) : null}
          {yaLlegada ? (
            <p className="text-sm text-zinc-700">Llegada confirmada.</p>
          ) : puedeLlegada ? (
            <form action={confirmarMomentoBono.bind(null, reservaId, "llegada")}>
              <Button type="submit" fullWidth>
                Confirmar llegada
              </Button>
            </form>
          ) : null}
        </div>
      ) : null}
    </Card>
  );
}
