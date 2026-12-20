import {
  loadAdminPropuestasBulto,
  loadAdminViajes,
} from "@/actions/admin-anuncios";
import { AdminAnunciosPanel } from "@/components/admin/AdminAnunciosPanel";

export const metadata = { title: "Anuncios — Administración" };

export default async function AdminAnunciosPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const tab = params.tab === "bultos" ? "bultos" : "viajes";
  const estado =
    typeof params.estado === "string" ? params.estado : "todas";

  const [viajesResult, bultos] = await Promise.all([
    tab === "viajes"
      ? loadAdminViajes(estado)
      : Promise.resolve({ viajes: [], activosVigentes: 0 }),
    tab === "bultos"
      ? loadAdminPropuestasBulto(estado)
      : Promise.resolve([]),
  ]);

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold text-zinc-900">Anuncios</h1>
        <p className="mt-1 text-sm text-zinc-600">
          Viajes publicados por conductores. Un anuncio de quien necesita
          plaza, bulto o mascota ya no se crea.
        </p>
        {tab === "viajes" ? (
          <p className="mt-2 text-sm font-semibold text-emerald-800">
            Viajes activos (publicados, sin reserva):{" "}
            {viajesResult.activosVigentes}
          </p>
        ) : null}
      </div>
      <AdminAnunciosPanel
        tab={tab}
        estado={estado}
        viajes={viajesResult.viajes}
        bultos={bultos}
        activosVigentes={viajesResult.activosVigentes}
      />
    </div>
  );
}
