import {
  loadAdminPropuestasBulto,
  loadAdminViajes,
} from "@/actions/admin-anuncios";
import { AdminAnunciosPanel } from "@/components/admin/AdminAnunciosPanel";

export const metadata = { title: "Anuncios — Administración" };

function resumenViajes(estado: string, contadores: {
  todas: number;
  activa: number;
  reservada: number;
  cancelada: number;
  caducada: number;
}): string {
  if (estado === "activa" || estado === "en_curso") {
    return `Viajes activos (publicados, sin reserva): ${contadores.activa}`;
  }
  if (estado === "reservada") {
    return `Viajes reservados: ${contadores.reservada}`;
  }
  if (estado === "cancelada") {
    return `Viajes cancelados: ${contadores.cancelada}`;
  }
  if (estado === "caducada") {
    return `Viajes caducados: ${contadores.caducada}`;
  }
  return `Viajes en total: ${contadores.todas}`;
}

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
      : Promise.resolve({
          viajes: [],
          activosVigentes: 0,
          contadores: {
            todas: 0,
            activa: 0,
            reservada: 0,
            cancelada: 0,
            caducada: 0,
          },
        }),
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
            {resumenViajes(estado, viajesResult.contadores)}
          </p>
        ) : null}
      </div>
      <AdminAnunciosPanel
        tab={tab}
        estado={estado}
        viajes={viajesResult.viajes}
        bultos={bultos}
        contadores={viajesResult.contadores}
      />
    </div>
  );
}
