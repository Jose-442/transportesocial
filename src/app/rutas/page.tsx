import { Suspense } from "react";
import { JsonLd } from "@/components/seo/JsonLd";
import { JSON_LD_RUTAS } from "@/lib/json-ld";
import { AlertaViajeBusqueda } from "@/components/rutas/AlertaViajeBusqueda";
import { RutaCard } from "@/components/rutas/RutaCard";
import { ListadoFiltros } from "@/components/listados/ListadoFiltros";
import { ScrollAResultadosBusqueda } from "@/components/listados/ScrollAResultadosBusqueda";
import { createClient } from "@/lib/supabase/server";
import { puedeDescuentoPrimerViaje } from "@/lib/descuentos/aplicar-primer-viaje";
import {
  filtrosToSearchQuery,
  parseFiltros,
  tieneBusquedaCompleta,
  tieneFiltrosActivos,
} from "@/lib/listado-filters";
import { listarRutasConCapacidad } from "@/lib/capacidad/rutas-listado";
import type { RutaListadoItem } from "@/lib/capacidad/rutas-listado";
import { Paginacion } from "@/components/listados/Paginacion";
import {
  POR_PAGINA_LISTADO,
  paginaPedida,
} from "@/lib/listado-paginacion";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Buscar viajes propuestos por conductores",
  description:
    "Busca viajes por carretera publicados por conductores. Reserva plaza, bulto, sobre o mascota si ese viaje lo ofrece.",
  alternates: {
    canonical: "/rutas",
  },
  openGraph: {
    type: "website",
    locale: "es_ES",
    siteName: "Transporte Social",
    url: "/rutas",
    title: "Buscar viajes propuestos por conductores · Transporte Social",
    description:
      "Busca viajes por carretera publicados por conductores. Reserva plaza, bulto, sobre o mascota si ese viaje lo ofrece.",
    images: [
      {
        url: "/brand/logo.png",
        width: 523,
        height: 523,
        alt: "Transporte Social",
      },
    ],
  },
  twitter: {
    card: "summary",
    title: "Buscar viajes propuestos por conductores · Transporte Social",
    description:
      "Busca viajes por carretera publicados por conductores. Reserva plaza, bulto, sobre o mascota si ese viaje lo ofrece.",
    images: ["/brand/logo.png"],
  },
};

export default async function RutasPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const filtros = parseFiltros(params);
  const pagina = paginaPedida(params);
  const busquedaCompleta = tieneBusquedaCompleta(filtros);
  const hayFiltros = tieneFiltrosActivos(filtros);
  const listadoSearch = busquedaCompleta ? filtrosToSearchQuery(filtros) : null;

  let rutas: RutaListadoItem[] = [];
  let sesion = false;
  let mostrarDescuentoPrimerViaje = false;
  let tieneAlerta = false;
  const fechaDia =
    filtros.fecha && /^\d{4}-\d{2}-\d{2}$/.test(filtros.fecha.slice(0, 10))
      ? filtros.fecha.slice(0, 10)
      : "";

  if (busquedaCompleta) {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    sesion = !!user;
    rutas = await listarRutasConCapacidad(supabase, filtros);
    if (user) {
      rutas = rutas.filter((ruta) => ruta.user_id !== user.id);
    }
    mostrarDescuentoPrimerViaje = user
      ? await puedeDescuentoPrimerViaje(user.id)
      : true;
    if (user && rutas.length === 0 && fechaDia) {
      const { data: alerta } = await supabase
        .from("alertas_viaje")
        .select("id")
        .eq("user_id", user.id)
        .eq("origen", filtros.origen!)
        .eq("destino", filtros.destino!)
        .eq("fecha", fechaDia)
        .maybeSingle();
      tieneAlerta = !!alerta;
    }
  }

  const totalPaginasRutas = Math.max(
    1,
    Math.ceil(rutas.length / POR_PAGINA_LISTADO)
  );
  const paginaRutas = Math.min(pagina, totalPaginasRutas);
  const rutasPagina = rutas.slice(
    (paginaRutas - 1) * POR_PAGINA_LISTADO,
    paginaRutas * POR_PAGINA_LISTADO
  );

  return (
    <div className="space-y-4">
      <JsonLd data={JSON_LD_RUTAS} />
      <div>
        <h1 className="text-xl font-bold leading-snug text-zinc-900 sm:text-2xl">
          Buscar viajes propuestos por conductores
        </h1>
      </div>

      <Suspense fallback={<p className="text-sm text-zinc-500">Cargando…</p>}>
        <ListadoFiltros tipo="viajes" />
      </Suspense>

      {!busquedaCompleta ? (
        hayFiltros ? (
          <p className="text-sm text-zinc-500">
            Completa salida y destino para ver los viajes. El día es opcional.
          </p>
        ) : null
      ) : (
        <div id="resultados-busqueda" className="scroll-mt-4 space-y-3">
          <ScrollAResultadosBusqueda
            activo={rutas.length > 0}
            clave={`${filtros.origen}|${filtros.destino}|${filtros.fecha}|${paginaRutas}|${rutas.length}`}
          />
          <p className="text-sm font-medium text-zinc-700">
            {rutas.length === 1
              ? "1 viaje encontrado"
              : `${rutas.length} viajes encontrados`}
          </p>
          {rutas.length === 0 ? (
            fechaDia ? (
              <AlertaViajeBusqueda
                origen={filtros.origen!}
                destino={filtros.destino!}
                fecha={fechaDia}
                sesion={sesion}
                tieneAlerta={tieneAlerta}
              />
            ) : filtros.fecha ? (
              <p className="text-sm text-zinc-500">
                No hay viajes en ese mes. Prueba otro mes o un día concreto.
              </p>
            ) : (
              <p className="text-sm text-zinc-500">
                No hay viajes próximos en esta ruta. Prueba con un mes o un
                día.
              </p>
            )
          ) : (
            <>
              <div className="space-y-3">
                {rutasPagina.map((ruta) => (
                  <RutaCard
                    key={ruta.id}
                    ruta={ruta}
                    listadoSearch={listadoSearch}
                    mostrarDescuentoPrimerViaje={mostrarDescuentoPrimerViaje}
                  />
                ))}
              </div>
              <Paginacion
                pagina={paginaRutas}
                totalPaginas={totalPaginasRutas}
                base="/rutas"
                busqueda={listadoSearch}
              />
            </>
          )}
        </div>
      )}
    </div>
  );
}
