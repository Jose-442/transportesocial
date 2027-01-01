import { JsonLd } from "@/components/seo/JsonLd";
import { JSON_LD_CIUDAD } from "@/lib/json-ld";
import { RutaCard } from "@/components/rutas/RutaCard";
import { BuscarCiudadForm } from "@/components/ciudad/BuscarCiudadForm";
import { ScrollAResultadosBusqueda } from "@/components/listados/ScrollAResultadosBusqueda";
import {
  busquedaCiudadCompleta,
  listarRutasCiudad,
  parseFiltrosCiudad,
} from "@/lib/ciudad/listado";
import { createClient } from "@/lib/supabase/server";
import { puedeDescuentoPrimerViaje } from "@/lib/descuentos/aplicar-primer-viaje";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Trayectos en tu ciudad entre barrios",
  description:
    "Busca trayectos dentro de tu ciudad, de barrio o polígono a barrio o polígono, publicados por conductores.",
  alternates: {
    canonical: "/ciudad",
  },
  openGraph: {
    type: "website",
    locale: "es_ES",
    siteName: "Transporte Social",
    url: "/ciudad",
    title: "Trayectos en tu ciudad entre barrios · Transporte Social",
    description:
      "Busca trayectos dentro de tu ciudad, de barrio o polígono a barrio o polígono, publicados por conductores.",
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
    title: "Trayectos en tu ciudad entre barrios · Transporte Social",
    description:
      "Busca trayectos dentro de tu ciudad, de barrio o polígono a barrio o polígono, publicados por conductores.",
    images: ["/brand/logo.png"],
  },
};

export default async function CiudadPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const filtros = parseFiltrosCiudad(params);
  const completa = busquedaCiudadCompleta(filtros);

  let rutas: Awaited<ReturnType<typeof listarRutasCiudad>>["rutas"] = [];
  let errorLista = "";
  let mostrarDescuentoPrimerViaje = false;
  if (completa) {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    const resultado = await listarRutasCiudad(supabase, filtros);
    errorLista = resultado.error ?? "";
    rutas = user
      ? resultado.rutas.filter((ruta) => ruta.user_id !== user.id)
      : resultado.rutas;
    mostrarDescuentoPrimerViaje = user
      ? await puedeDescuentoPrimerViaje(user.id)
      : true;
  }

  return (
    <div className="space-y-4">
      <JsonLd data={JSON_LD_CIUDAD} />
      <div>
        <h1 className="text-xl font-bold leading-snug text-zinc-900 sm:text-2xl">
          Buscar trayecto en mi ciudad
        </h1>
        <p className="mt-1 text-sm text-zinc-600">
          Eliges barrio o polígono. La calle se concreta en el chat.
        </p>
      </div>

      <BuscarCiudadForm inicial={filtros} />

      {errorLista ? (
        <p className="text-sm text-red-700">{errorLista}</p>
      ) : completa ? (
        <div id="resultados-busqueda" className="scroll-mt-4 space-y-3">
          <ScrollAResultadosBusqueda
            activo={rutas.length > 0}
            clave={`${filtros.ciudad}|${filtros.desde}|${filtros.hasta}|${filtros.fecha}|${rutas.length}`}
          />
          <p className="text-sm font-medium text-zinc-700">
            {rutas.length === 1
              ? "1 trayecto encontrado"
              : `${rutas.length} trayectos encontrados`}
          </p>
          {rutas.length === 0 ? (
            <p className="text-sm text-zinc-500">
              No hay trayectos con sitio libre en ese recorrido.
            </p>
          ) : (
            <ul className="space-y-3">
              {rutas.map((ruta) => (
                <li key={ruta.id}>
                  <RutaCard
                    ruta={ruta}
                    mostrarDescuentoPrimerViaje={mostrarDescuentoPrimerViaje}
                  />
                </li>
              ))}
            </ul>
          )}
        </div>
      ) : (
        <p className="text-sm text-zinc-500">
          Elige salida y llegada para ver los trayectos. El día es opcional.
        </p>
      )}
    </div>
  );
}
