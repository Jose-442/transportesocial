import Link from "next/link";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { UserAvatar } from "@/components/profile/UserAvatar";
import { DesglosePrecio } from "@/components/reservas/DesglosePrecio";
import { desglosePago } from "@/lib/precios/desglose-pago";
import { descuentoAplicableEur } from "@/lib/descuentos/primer-viaje";
import { resumenVehiculoPublico } from "@/lib/vehiculo";
import type { OfertaPrecio, PerfilPublico } from "@/types/database";
import { OfertaAcciones } from "./OfertaAcciones";
import { RetirarOfertaButton } from "./RetirarOfertaButton";

const estadoTone = {
  pendiente: "amber",
  aceptada: "green",
  rechazada: "zinc",
  expirada: "zinc",
} as const;

export function OfertasList({
  ofertas,
  esDueno,
  userId = null,
  perfiles = {},
  descuentoPrimerViaje = false,
}: {
  ofertas: OfertaPrecio[];
  esDueno: boolean;
  userId?: string | null;
  perfiles?: Record<string, PerfilPublico>;
  descuentoPrimerViaje?: boolean;
}) {
  if (ofertas.length === 0) {
    return (
      <p className="text-base text-zinc-500">Aún no hay propuestas de precio.</p>
    );
  }

  return (
    <div className="space-y-3">
      {ofertas.map((oferta) => {
        const perfil = perfiles[oferta.conductor_id];
        const vehiculo = perfil ? resumenVehiculoPublico(perfil) : null;
        const esMia = Boolean(userId) && oferta.conductor_id === userId;
        const desglose = desglosePago([
          {
            tipo: "bulto_oferta",
            precio_neto: Number(oferta.precio_neto),
            precio_total: Number(oferta.precio_total),
            cantidad: oferta.desglose?.plazas_ofrecidas ?? 0,
            bulto_descripcion: oferta.desglose?.precio_neto_bulto ? "bulto" : null,
            desglose: oferta.desglose,
          },
        ]);

        return (
          <Card key={oferta.id}>
            {esDueno && perfil && (
              <div className="mb-3 flex items-start gap-3 border-b border-zinc-100 pb-3">
                <UserAvatar
                  name={perfil.display_name}
                  avatarUrl={perfil.avatar_url}
                  size={40}
                />
                <div className="min-w-0 flex-1">
                  <Link
                    href={`/perfil/${perfil.id}`}
                    className="font-semibold text-emerald-700 hover:text-emerald-800"
                  >
                    {perfil.display_name}
                  </Link>
                  {perfil.sobre_ti?.trim() && (
                    <p className="mt-1 line-clamp-2 text-sm text-zinc-600">
                      {perfil.sobre_ti.trim()}
                    </p>
                  )}
                  {vehiculo && (
                    <p className="mt-1 text-sm text-zinc-600">{vehiculo}</p>
                  )}
                </div>
              </div>
            )}
            <div className="flex items-start justify-between gap-3">
              <div>
                <DesglosePrecio
                  lineas={desglose.lineas}
                  totalCentimos={desglose.totalCentimos}
                  descuentoCentimos={
                    descuentoPrimerViaje && esDueno
                      ? Math.round(
                          descuentoAplicableEur(
                            desglose.totalCentimos / 100,
                            Number(oferta.precio_neto)
                          ) * 100
                        )
                      : 0
                  }
                />
                {oferta.desglose &&
                  oferta.desglose.plazas_solicitadas > 0 &&
                  oferta.desglose.plazas_ofrecidas <
                    oferta.desglose.plazas_solicitadas && (
                    <div className="mt-1 space-y-0.5 text-sm text-zinc-600">
                      <p>
                        {oferta.desglose.precio_total_bulto != null
                          ? oferta.desglose.plazas_ofrecidas === 0
                            ? "Cubre solo el bulto"
                            : `Cubre el bulto y ${oferta.desglose.plazas_ofrecidas} pasajero${oferta.desglose.plazas_ofrecidas !== 1 ? "s" : ""}`
                          : `Cubre ${oferta.desglose.plazas_ofrecidas} pasajero${oferta.desglose.plazas_ofrecidas !== 1 ? "s" : ""}`}
                      </p>
                      <p className="whitespace-nowrap">
                        {`Queda pendiente: Faltan ${
                          oferta.desglose.plazas_solicitadas -
                          oferta.desglose.plazas_ofrecidas
                        } pasajero${
                          oferta.desglose.plazas_solicitadas -
                            oferta.desglose.plazas_ofrecidas !==
                          1
                            ? "s"
                            : ""
                        }`}
                      </p>
                    </div>
                  )}
                {oferta.desglose &&
                  oferta.desglose.precio_total_bulto != null &&
                  (oferta.desglose.plazas_solicitadas === 0 ||
                    oferta.desglose.plazas_ofrecidas >=
                      oferta.desglose.plazas_solicitadas) && (
                    <p className="mt-1 text-sm text-zinc-600">
                      {oferta.desglose.plazas_ofrecidas > 0
                        ? `Cubre el bulto y ${oferta.desglose.plazas_ofrecidas} pasajero${oferta.desglose.plazas_ofrecidas !== 1 ? "s" : ""}`
                        : "Cubre el bulto"}
                    </p>
                  )}
                {oferta.mensaje && (
                  <div className="mt-2">
                    <p className="text-sm font-semibold text-zinc-800">
                      Aclaración del conductor:
                    </p>
                    <p className="mt-0.5 text-base text-zinc-600">{oferta.mensaje}</p>
                  </div>
                )}
              </div>
              {/* El dueño no necesita el badge «pendiente»: ya tiene Aceptar/Rechazar. */}
              {!(esDueno && oferta.estado === "pendiente") && (
                <Badge tone={estadoTone[oferta.estado]}>
                  {esMia && oferta.estado === "pendiente"
                    ? "A falta de aprobación"
                    : oferta.estado}
                </Badge>
              )}
            </div>
            {esDueno && oferta.estado === "pendiente" && (
              <OfertaAcciones ofertaId={oferta.id} />
            )}
            {esMia && oferta.estado === "pendiente" && (
              <RetirarOfertaButton ofertaId={oferta.id} />
            )}
          </Card>
        );
      })}
    </div>
  );
}
