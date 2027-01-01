import Link from "next/link";
import { Card } from "@/components/ui/Card";
import { createClient } from "@/lib/supabase/server";
import { formatCiudad } from "@/lib/format-ciudad";
import {
  ETIQUETA_ESTADO_BONO,
  esEstadoBono,
} from "@/lib/bono-energetico";

type FilaBono = {
  id: string;
  reserva_id: string;
  origen: string;
  destino: string;
  km: number | null;
  kwh: number | null;
  estado: string;
  created_at: string;
};

export async function CuentaBonosEnergeticos({ userId }: { userId: string }) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("bonos_energeticos")
    .select("id, reserva_id, origen, destino, km, kwh, estado, created_at")
    .or(`cliente_id.eq.${userId},transportista_id.eq.${userId}`)
    .order("created_at", { ascending: false })
    .limit(40);

  if (error) return null;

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

  return (
    <Card className="space-y-3">
      <h2 className="font-semibold text-zinc-900">Mis Bonos Energéticos</h2>
      <p className="text-sm text-zinc-700">
        Ahorro estimado validado:{" "}
        <strong>{Math.round(kwhValidados * 1000) / 1000} kWh</strong>
      </p>
      {filas.length === 0 ? (
        <p className="text-sm text-zinc-600">Aún no hay bonos.</p>
      ) : (
        <ul className="space-y-2">
          {filas.map((fila) => {
            const etiqueta = esEstadoBono(fila.estado)
              ? ETIQUETA_ESTADO_BONO[fila.estado]
              : fila.estado;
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
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}
