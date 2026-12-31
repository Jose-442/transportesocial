import { CardLink } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { AsientosLibresDots } from "@/components/capacidad/AsientosLibresDots";
import { formatFechaDiaEs, formatHoraEs } from "@/lib/datetime-form";
import { formatEur } from "@/lib/pricing";
import { descuentoAplicableEur } from "@/lib/descuentos/primer-viaje";
import {
  GloboDescuentoPrimerViaje,
  RecuadroDescuentoPrimerViaje,
} from "@/components/reservas/RecuadroDescuentoPrimerViaje";
import { tituloTrayectoCiudad } from "@/lib/ciudad/zonas-burgos";
import { formatCiudad } from "@/lib/format-ciudad";
import { rutaOfreceBulto } from "@/lib/espacio-opciones";
import {
  badgeOfertaRuta,
  etiquetaAsientosLibres,
  lineasOfertaRuta,
} from "@/lib/oferta-ruta-labels";
import type { RutaConductor } from "@/types/database";
import type { RutaListadoItem } from "@/lib/capacidad/rutas-listado";

export function RutaCard({
  ruta,
  listadoSearch = null,
  variant = "listado",
  mostrarDescuentoPrimerViaje = false,
}: {
  ruta: RutaConductor | RutaListadoItem;
  listadoSearch?: string | null;
  variant?: "listado" | "cuenta";
  mostrarDescuentoPrimerViaje?: boolean;
}) {
  const fecha = formatFechaDiaEs(String(ruta.fecha_salida));
  const horaSalida = formatHoraEs(String(ruta.fecha_llegada_prevista));

  const item = ruta as RutaListadoItem;
  const asientoOfrecidas = item.asientoOfrecidas ?? 0;
  const asientoOcupadas = item.asientoOcupadas ?? 0;
  const asientoLibres = Math.max(0, asientoOfrecidas - asientoOcupadas);
  const tieneAsientos = asientoOfrecidas > 0;
  const conBulto =
    item.bultoDisponible ?? rutaOfreceBulto(ruta.espacio_disponible);
  const espacioBulto =
    item.espacioBultoListado ?? ruta.espacio_disponible;
  const precioBulto = conBulto
    ? (item.precioBultoPublicado ?? Number(ruta.precio_publicado))
    : null;
  const precioPlaza =
    item.precioPlazaPublicado ??
    (tieneAsientos && !conBulto ? Number(ruta.precio_publicado) : null);
  const precioPlazaNeto =
    item.precioPlazaNeto ??
    (tieneAsientos && !conBulto ? Number(ruta.precio_neto) : null);
  const precioDescuento =
    precioPlaza != null && asientoLibres > 0 ? precioPlaza : precioBulto;
  const netoDescuento =
    precioPlaza != null && asientoLibres > 0
      ? precioPlazaNeto
      : (item.precioBultoNeto ?? Number(ruta.precio_neto));
  const descuentoEur =
    mostrarDescuentoPrimerViaje &&
    variant === "listado" &&
    precioDescuento != null &&
    netoDescuento != null
      ? descuentoAplicableEur(precioDescuento, netoDescuento)
      : 0;

  const ofertaInput = {
    espacio_disponible: espacioBulto,
    asientoOfrecidas: asientoLibres,
    bultoDisponible: conBulto,
    sobreDisponible: Boolean(item.sobreDisponible),
    estado: ruta.estado,
  };

  const href = listadoSearch
    ? `/rutas/${ruta.id}?${listadoSearch}`
    : `/rutas/${ruta.id}`;

  const titulo =
    tituloTrayectoCiudad(ruta) ||
    `${formatCiudad(ruta.origen)} → ${formatCiudad(ruta.destino)}`;
  const lineasOferta = lineasOfertaRuta(ofertaInput);
  const bloquePrecio = () =>
    variant === "cuenta" ? (
      <p className="max-w-[6.5rem] text-right text-[10px] font-bold uppercase leading-tight text-emerald-800 sm:max-w-none sm:text-xs">
        Propuesta de viaje
      </p>
    ) : (
      <div className="space-y-1 text-right">
        {precioBulto != null && (
          <p className="text-lg font-bold leading-tight text-emerald-700">
            {formatEur(precioBulto)}
            <span className="mt-0.5 block text-[10px] font-semibold uppercase tracking-wide text-zinc-500">
              {item.precioBultoDesde ? "Desde · bulto" : "Por bulto"}
            </span>
          </p>
        )}
        {item.sobreDisponible && item.precioSobrePublicado != null && (
          <p className="text-lg font-bold leading-tight text-emerald-700">
            {formatEur(item.precioSobrePublicado)}
            <span className="mt-0.5 block text-[10px] font-semibold uppercase tracking-wide text-zinc-500">
              Sobre o cajita
            </span>
          </p>
        )}
        {precioPlaza != null && asientoLibres > 0 && (
          <p className="text-lg font-bold leading-tight text-emerald-700">
            {formatEur(precioPlaza)}
            <span className="mt-0.5 block text-[10px] font-semibold uppercase tracking-wide text-zinc-500">
              Por plaza
            </span>
          </p>
        )}
      </div>
    );

  const detalles = () => (
    <>
      <p className="mt-1 text-sm text-zinc-600 max-md:whitespace-nowrap">
        {fecha} · {horaSalida}
      </p>
      {item.busquedaEsTramo && (
        <div className="mt-1 space-y-0.5 text-sm font-medium text-amber-800">
          <p>Pasa por el tramo que solicitas</p>
          <p className="font-normal">
            Primero pagas el total; luego puedes pedir rebaja por el tramo
          </p>
        </div>
      )}
      {(item.paradas?.length ?? 0) > 0 && (
        <p className="mt-1 text-xs text-zinc-500">
          Paradas:{" "}
          {item.paradas!
            .map((p) => formatCiudad(p.municipio))
            .join(" · ")}
        </p>
      )}
      {ruta.acepta_mascotas === true && (
        <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 md:flex-nowrap">
          <Badge
            tone="turquoise"
            className="shrink-0 px-3.5 py-1.5 text-sm"
          >
            SI LLEVO MASCOTAS
          </Badge>
          <span className="text-sm text-teal-800 md:whitespace-nowrap">
            (acompañadas y normativa DGT)
          </span>
        </div>
      )}
      {variant === "cuenta" && (
        <p className="mt-1 text-lg font-bold text-emerald-700">
          {formatEur(Number(ruta.precio_publicado))}
        </p>
      )}
      <div className="mt-1 space-y-0.5 text-sm font-medium text-emerald-800">
        {lineasOferta.map((linea) => (
          <p key={linea}>{linea}</p>
        ))}
      </div>
      {asientoLibres > 0 && (
        <div className="mt-2 flex flex-nowrap items-center gap-2">
          <span className="text-xs font-semibold uppercase tracking-wide text-zinc-500 max-md:whitespace-nowrap">
            {etiquetaAsientosLibres(asientoLibres)}
          </span>
          <AsientosLibresDots
            ofrecidas={asientoOfrecidas}
            ocupadas={asientoOcupadas}
            size="sm"
          />
        </div>
      )}
      <p className="mt-2 text-base text-zinc-500 max-md:whitespace-nowrap">
        Pulsa para ver detalles
      </p>
    </>
  );

  return (
    <div className="space-y-2">
      <CardLink href={href} className="w-full">
        <div className="md:hidden">
          <div className="flex items-start justify-between gap-2">
            <p className="min-w-0 font-semibold text-emerald-700">{titulo}</p>
            <div className="shrink-0">{bloquePrecio()}</div>
          </div>
          {variant === "listado" && (
            <Badge
              tone="green"
              className="mt-1 max-w-full whitespace-nowrap px-3.5 py-1.5 text-sm"
            >
              {badgeOfertaRuta(ofertaInput)}
            </Badge>
          )}
          {detalles()}
          <div className="mt-2 flex justify-end">
            <GloboDescuentoPrimerViaje descuentoEur={descuentoEur} />
          </div>
        </div>

        <div className="hidden md:block">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <p className="min-w-0 font-semibold text-emerald-700">{titulo}</p>
                {variant === "listado" && (
                  <Badge
                    tone="green"
                    className="shrink-0 px-3.5 py-1.5 text-sm"
                  >
                    {badgeOfertaRuta(ofertaInput)}
                  </Badge>
                )}
              </div>
              {detalles()}
            </div>
            <div className="shrink-0 text-right">{bloquePrecio()}</div>
          </div>
        </div>
      </CardLink>
      <RecuadroDescuentoPrimerViaje descuentoEur={descuentoEur} />
    </div>
  );
}
