import { requireAdminUser, getAdminDb } from "@/lib/admin/require-admin";
import { formatCiudad } from "@/lib/format-ciudad";
import {
  ETIQUETA_ESTADO_BONO,
  esEstadoBono,
} from "@/lib/bono-energetico";

export const metadata = { title: "Bono Energético — Administración" };

export default async function AdminBonosPage() {
  await requireAdminUser();
  const admin = getAdminDb();
  if (!admin) {
    return <p className="text-sm text-zinc-700">Servidor no configurado.</p>;
  }

  const consulta = await admin
    .from("bonos_energeticos")
    .select("id, reserva_id, origen, destino, km, kwh, bono_eur, num_pasajeros, estado, cae_oficial_posible, created_at")
    .order("created_at", { ascending: false })
    .limit(100);
  const { data, error } = consulta.error
    ? await admin
        .from("bonos_energeticos")
        .select("id, reserva_id, origen, destino, km, kwh, num_pasajeros, estado, cae_oficial_posible, created_at")
        .order("created_at", { ascending: false })
        .limit(100)
    : consulta;

  const filas = data ?? [];

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold text-zinc-900">Bono Energético</h1>
        <p className="mt-1 text-sm text-zinc-600">
          Ahorro estimado. El CSV lleva solo los viajes validados.
        </p>
      </div>
      <a
        href="/api/admin/bonos-csv"
        className="inline-flex min-h-11 items-center justify-center rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white"
      >
        Descargar CSV de validados
      </a>
      {error ? (
        <p className="text-sm text-zinc-700">
          Falta aplicar el SQL 108 en Supabase.
        </p>
      ) : filas.length === 0 ? (
        <p className="text-sm text-zinc-700">Aún no hay bonos.</p>
      ) : (
        <ul className="space-y-2">
          {filas.map((fila) => {
            const estado = String(fila.estado ?? "");
            const etiqueta = esEstadoBono(estado)
              ? ETIQUETA_ESTADO_BONO[estado]
              : estado;
            return (
              <li
                key={String(fila.id)}
                className="rounded-xl border border-zinc-200 bg-white p-3 text-sm text-zinc-700"
              >
                {formatCiudad(String(fila.origen))} →{" "}
                {formatCiudad(String(fila.destino))} · {etiqueta}
                {fila.kwh != null ? ` · ${fila.kwh} kWh` : ""}
                {Number(fila.bono_eur ?? 0) >= 0.01
                  ? ` · ${Number(fila.bono_eur).toFixed(2).replace(".", ",")} €`
                  : ""}
                {fila.cae_oficial_posible ? " · CAE posible" : ""}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
