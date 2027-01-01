import Link from "next/link";
import { Card } from "@/components/ui/Card";
import { createClient } from "@/lib/supabase/server";
import { formatCiudad } from "@/lib/format-ciudad";
import {
  ETIQUETA_ESTADO_BONO,
  esEstadoBono,
} from "@/lib/bono-energetico";
import { acreditarSaldosBonosSiActivo } from "@/lib/bono-acreditar-saldos";
import { bonosEurosEnabled } from "@/lib/bonos-euros-flag";

type FilaBono = {
  id: string;
  reserva_id: string;
  origen: string;
  destino: string;
  km: number | null;
  kwh: number | null;
  bono_eur?: number | null;
  estado: string;
  created_at: string;
};

function eurosTexto(valor: number): string {
  return `${valor.toFixed(2).replace(".", ",")} €`;
}

export async function CuentaBonosEnergeticos({ userId }: { userId: string }) {
  const eurosPublicos = bonosEurosEnabled();
  if (eurosPublicos) {
    await acreditarSaldosBonosSiActivo();
  }
  const supabase = await createClient();
  const consulta = await supabase
    .from("bonos_energeticos")
    .select(
      "id, reserva_id, origen, destino, km, kwh, bono_eur, estado, created_at"
    )
    .or(`cliente_id.eq.${userId},transportista_id.eq.${userId}`)
    .order("created_at", { ascending: false })
    .limit(40);

  const { data, error } = consulta.error
    ? await supabase
        .from("bonos_energeticos")
        .select("id, reserva_id, origen, destino, km, kwh, estado, created_at")
        .or(`cliente_id.eq.${userId},transportista_id.eq.${userId}`)
        .order("created_at", { ascending: false })
        .limit(40)
    : consulta;

  if (error) return null;

  const { data: perfil } = await supabase
    .from("profiles")
    .select("bono_descuento_eur, bono_conductor_eur")
    .eq("id", userId)
    .maybeSingle();

  const ids = ((data ?? []) as FilaBono[]).map((fila) => fila.reserva_id);
  const { data: reservas } =
    ids.length > 0
      ? await supabase.from("reservas").select("id, estado, pagada_en").in("id", ids)
      : { data: [] };
  const pagadas = new Set(
    (reservas ?? [])
      .filter((fila) => Boolean(fila.pagada_en))
      .map((fila) => String(fila.id))
  );
  const filas = ((data ?? []) as FilaBono[]).filter((fila) =>
    pagadas.has(fila.reserva_id)
  );
  const kwhValidados = filas
    .filter((fila) => fila.estado === "validado" || fila.estado === "pagado")
    .reduce((suma, fila) => suma + Number(fila.kwh ?? 0), 0);
  const descuento = eurosPublicos ? Number(perfil?.bono_descuento_eur ?? 0) : 0;
  const pendienteConductor = eurosPublicos
    ? Number(perfil?.bono_conductor_eur ?? 0)
    : 0;

  return (
    <Card className="space-y-3">
      <h2 className="font-semibold text-zinc-900">Mis Bonos Energéticos</h2>
      <p className="text-sm text-zinc-700">
        Ahorro estimado validado:{" "}
        <strong>{Math.round(kwhValidados * 1000) / 1000} kWh</strong>
      </p>
      {!eurosPublicos ? (
        <p className="text-sm text-zinc-700">Bonos en euros próximamente.</p>
      ) : null}
      {descuento >= 0.01 ? (
        <p className="text-sm text-zinc-700">
          Descuento para tu siguiente viaje:{" "}
          <strong>{eurosTexto(descuento)}</strong>
        </p>
      ) : null}
      {pendienteConductor >= 0.01 ? (
        <p className="text-sm text-zinc-700">
          Bono pendiente de ingreso:{" "}
          <strong>{eurosTexto(pendienteConductor)}</strong>
        </p>
      ) : null}
      {filas.length === 0 ? (
        <p className="text-sm text-zinc-600">Aún no hay bonos.</p>
      ) : (
        <ul className="space-y-2">
          {filas.map((fila) => {
            const etiqueta = esEstadoBono(fila.estado)
              ? ETIQUETA_ESTADO_BONO[fila.estado]
              : fila.estado;
            const eurosBono = eurosPublicos ? Number(fila.bono_eur ?? 0) : 0;
            return (
              <li key={fila.id} className="text-sm text-zinc-700">
                <Link
                  href={`/reservas/${fila.reserva_id}`}
                  className="font-semibold text-emerald-800"
                >
                  {formatCiudad(fila.origen)} → {formatCiudad(fila.destino)}
                </Link>
                <span>
                  {" "}
                  · {etiqueta}
                  {fila.kwh != null ? ` · ${fila.kwh} kWh` : ""}
                  {eurosBono >= 0.01 ? ` · ${eurosTexto(eurosBono)}` : ""}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}
