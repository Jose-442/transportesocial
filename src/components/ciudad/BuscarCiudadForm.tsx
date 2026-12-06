"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { DatePickerInput } from "@/components/ui/PickerInput";
import { DesplegableCiudad } from "@/components/ciudad/DesplegableCiudad";
import {
  ETIQUETA_MUNICIPIO_URBANO,
  ciudadesParaDesplegable,
  ciudadUrbana,
  zonasParaDesplegable,
} from "@/lib/ciudad/zonas-burgos";
import type { FiltrosCiudad } from "@/lib/ciudad/listado";

export function BuscarCiudadForm({ inicial }: { inicial: FiltrosCiudad }) {
  const router = useRouter();
  const [ciudad, setCiudad] = useState(inicial.ciudad);
  const [desde, setDesde] = useState(inicial.desde);
  const [hasta, setHasta] = useState(inicial.hasta);
  const [fecha, setFecha] = useState(inicial.fecha);
  const [error, setError] = useState("");

  const actual = ciudadUrbana(ciudad);
  const opcionesZona = actual ? zonasParaDesplegable(actual) : [];
  const opcionesCiudad = ciudadesParaDesplegable();

  function armarQuery(): string | null {
    if (!actual || !desde || !hasta) return null;
    const params = new URLSearchParams();
    params.set("ciudad", actual.id);
    params.set("desde", desde);
    params.set("hasta", hasta);
    if (fecha) params.set("fecha", fecha);
    return params.toString();
  }

  function buscar({ mostrarErrores = false } = {}) {
    if (!actual) {
      if (mostrarErrores) setError("Elige el municipio.");
      return;
    }
    if (!desde || !hasta) {
      if (mostrarErrores) setError("Elige desde dónde sales y hasta dónde.");
      return;
    }
    const qs = armarQuery();
    if (!qs) return;
    setError("");
    const actualQs =
      typeof window !== "undefined"
        ? window.location.search.replace(/^\?/, "")
        : "";
    if (actualQs === qs) return;
    router.push(`/ciudad?${qs}`);
  }

  // Como en buscar entre ciudades: con municipio, desde y hasta, busca sola.
  useEffect(() => {
    if (!actual || !desde || !hasta) return;
    const espera = window.setTimeout(() => {
      buscar();
    }, 350);
    return () => window.clearTimeout(espera);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- busca con el estado actual
  }, [actual?.id, desde, hasta, fecha]);

  return (
    <div className="space-y-3 rounded-2xl border border-zinc-200 bg-white p-4">
      <DesplegableCiudad
        label={ETIQUETA_MUNICIPIO_URBANO}
        value={actual?.id ?? ""}
        options={opcionesCiudad}
        placeholder="Selecciona o empieza a escribir…"
        onChange={(v) => {
          setCiudad(v);
          setDesde("");
          setHasta("");
        }}
      />
      <DesplegableCiudad
        label="Desde"
        placeholder="Barrio o polígono"
        value={desde}
        options={opcionesZona}
        disabled={!actual}
        onChange={setDesde}
      />
      <DesplegableCiudad
        label="Hasta"
        placeholder="Barrio o polígono"
        value={hasta}
        options={opcionesZona}
        disabled={!actual}
        onChange={setHasta}
      />
      <DatePickerInput
        label="Día"
        hint="Si lo dejas vacío, enseña los próximos."
        value={fecha}
        onChange={setFecha}
      />
      <p className="text-base leading-snug text-zinc-600">
        La búsqueda se hace sola al elegir municipio, desde y hasta.
      </p>
      {error && <p className="text-sm text-red-700">{error}</p>}
      <Button type="button" fullWidth onClick={() => buscar({ mostrarErrores: true })}>
        Buscar
      </Button>
    </div>
  );
}
