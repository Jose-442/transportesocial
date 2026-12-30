"use client";

import { useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { solicitarReservaCapacidad } from "@/actions/reservas";
import { CamposIdentidadPago } from "@/components/cuenta/CamposIdentidadPago";
import { guardarIdentidadParaPagar } from "@/lib/guardar-identidad-pago";
import { DeclaracionPorteCampos } from "@/components/reservas/DeclaracionPorteCampos";
import { DesglosePrecio } from "@/components/reservas/DesglosePrecio";
import { desglosePago } from "@/lib/precios/desglose-pago";
import { descuentoAplicableEur } from "@/lib/descuentos/primer-viaje";
import { formatEur } from "@/lib/pricing";
import { CampoTramoReserva } from "@/components/reservas/CampoTramoReserva";
import { esTramoElegido, puntoDesdeFiltro } from "@/lib/rutas/paradas";
import { TEXTO_SOBRE } from "@/lib/sobre";
import type { OfertaCapacidad } from "@/types/database";

export function ReservarSobreForm({
  oferta,
  faltaIdentidad = false,
  identidadInicial,
  puntosRuta = [],
  tramoBusqueda = null,
  descuentoPrimerViaje: descuentoInicial = false,
}: {
  oferta: OfertaCapacidad;
  faltaIdentidad?: boolean;
  identidadInicial?: { telefono: string; documento: string };
  puntosRuta?: string[];
  tramoBusqueda?: { origen: string; destino: string } | null;
  descuentoPrimerViaje?: boolean;
}) {
  const [descuentoPrimerViaje, setDescuentoPrimerViaje] =
    useState(descuentoInicial);
  const pideTramo = puntosRuta.length >= 3;
  const [tramoOrigen, setTramoOrigen] = useState(
    tramoBusqueda ? puntoDesdeFiltro(puntosRuta, tramoBusqueda.origen) : ""
  );
  const [tramoDestino, setTramoDestino] = useState(
    tramoBusqueda ? puntoDesdeFiltro(puntosRuta, tramoBusqueda.destino) : ""
  );
  const [descripcion, setDescripcion] = useState("");
  const [medidas, setMedidas] = useState("");
  const [declaracion, setDeclaracion] = useState(false);
  const [hayFoto, setHayFoto] = useState(false);
  const [identidad, setIdentidad] = useState({
    telefono: identidadInicial?.telefono ?? "",
    documento: identidadInicial?.documento ?? "",
  });
  const pedirIdentidad = faltaIdentidad;
  const [error, setError] = useState<string | null>(null);
  const [errorTramo, setErrorTramo] = useState<string | null>(null);
  const [errorTelefono, setErrorTelefono] = useState<string | null>(null);
  const [errorDocumento, setErrorDocumento] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const enviando = useRef(false);

  const desglose = desglosePago([
    {
      tipo: "capacidad_extra",
      precio_neto: Number(oferta.precio_neto),
      precio_total: Number(oferta.precio_publicado),
      cantidad: 1,
      bulto_descripcion: TEXTO_SOBRE,
    },
  ]);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (enviando.current) return;
    enviando.current = true;
    setError(null);
    setErrorTramo(null);
    setLoading(true);

    if (pideTramo) {
      if (!tramoOrigen || !tramoDestino) {
        setErrorTramo("Elige el tramo que necesitas (subida y bajada).");
        setError("Elige el tramo que necesitas (subida y bajada).");
        enviando.current = false;
        setLoading(false);
        return;
      }
      const i0 = puntosRuta.indexOf(tramoOrigen);
      const i1 = puntosRuta.indexOf(tramoDestino);
      if (i0 < 0 || i1 < 0 || i1 <= i0) {
        setErrorTramo("La bajada tiene que ser después de la subida.");
        setError("La bajada tiene que ser después de la subida.");
        enviando.current = false;
        setLoading(false);
        return;
      }
    }

    const formData = new FormData(e.currentTarget);
    formData.set("oferta_id", oferta.id);
    formData.set("cantidad", "1");
    if (pideTramo) {
      formData.set("tramo_origen", tramoOrigen);
      formData.set("tramo_destino", tramoDestino);
      if (esTramoElegido(puntosRuta, tramoOrigen, tramoDestino)) {
        formData.set("es_tramo", "1");
      }
    }

    const foto = formData.get("foto");
    if (!(foto instanceof File) || foto.size <= 0) {
      setError("Añade al menos una foto del sobre o de la cajita.");
      enviando.current = false;
      setLoading(false);
      return;
    }
    if (!declaracion) {
      setError("Debes aceptar la declaración de responsabilidad del porte.");
      enviando.current = false;
      setLoading(false);
      return;
    }

    if (pedirIdentidad) {
      setErrorTelefono(null);
      setErrorDocumento(null);
      const guardado = await guardarIdentidadParaPagar(
        identidad.telefono,
        identidad.documento
      );
      if (!guardado.ok) {
        setErrorTelefono(guardado.errorTelefono ?? null);
        setErrorDocumento(guardado.errorDocumento ?? null);
        setError(guardado.error ?? null);
        enviando.current = false;
        setLoading(false);
        return;
      }
      if (descuentoPrimerViaje && guardado.descuentoPrimerViaje === false) {
        setDescuentoPrimerViaje(false);
        enviando.current = false;
        setLoading(false);
        return;
      }
    }

    let result: Awaited<ReturnType<typeof solicitarReservaCapacidad>>;
    try {
      result = await Promise.race([
        solicitarReservaCapacidad(formData),
        new Promise<never>((_, reject) => {
          setTimeout(() => reject(new Error("tiempo")), 45000);
        }),
      ]);
    } catch {
      setError("No se ha podido preparar el pago. Prueba otra vez.");
      enviando.current = false;
      setLoading(false);
      return;
    }

    if (result.error) {
      setError(result.error);
      enviando.current = false;
      setLoading(false);
      return;
    }

    if (result.checkoutUrl) {
      if (result.reservaId) {
        const { guardarVueltaPago } = await import("@/lib/pago-vuelta");
        guardarVueltaPago(result.reservaId);
      }
      window.location.replace(result.checkoutUrl);
      return;
    }

    setError("No se pudo abrir la página de la tarjeta. Prueba otra vez.");
    enviando.current = false;
    setLoading(false);
  }

  return (
    <form onSubmit={onSubmit} className="space-y-3">
      <p className="text-base font-semibold text-zinc-900">{TEXTO_SOBRE}</p>
      <p className="text-sm text-zinc-600">
        Va aparte del bulto. Precio {formatEur(Number(oferta.precio_publicado))}.
        No ocupa el hueco del bulto.
      </p>
      {pideTramo ? (
        <CampoTramoReserva
          puntos={puntosRuta}
          origen={tramoOrigen}
          destino={tramoDestino}
          error={errorTramo}
          onOrigen={setTramoOrigen}
          onDestino={setTramoDestino}
        />
      ) : null}
      <DeclaracionPorteCampos
        declaracionAceptada={declaracion}
        onDeclaracion={setDeclaracion}
        descripcion={descripcion}
        onDescripcion={setDescripcion}
        medidas={medidas}
        onMedidas={setMedidas}
        faltaFoto={!hayFoto && Boolean(error)}
        faltaDeclaracion={!declaracion && Boolean(error)}
        onFoto={setHayFoto}
      />
      <DesglosePrecio
        lineas={desglose.lineas}
        totalCentimos={desglose.totalCentimos}
        descuentoCentimos={
          descuentoPrimerViaje
            ? Math.round(
                descuentoAplicableEur(
                  desglose.totalCentimos / 100,
                  Number(oferta.precio_neto)
                ) * 100
              )
            : 0
        }
      />
      {pedirIdentidad ? (
        <CamposIdentidadPago
          telefono={identidad.telefono}
          documento={identidad.documento}
          errorTelefono={errorTelefono}
          errorDocumento={errorDocumento}
          onTelefono={(telefono) =>
            setIdentidad((prev) => ({ ...prev, telefono }))
          }
          onDocumento={(documento) =>
            setIdentidad((prev) => ({ ...prev, documento }))
          }
        />
      ) : null}
      {error ? (
        <p className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-800">
          {error}
        </p>
      ) : null}
      <Button type="submit" fullWidth disabled={loading}>
        {loading ? "Preparando pago..." : "Reservar sobre o cajita"}
      </Button>
    </form>
  );
}
