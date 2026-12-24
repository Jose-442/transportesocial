"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Input, Textarea } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { crearOfertaCapacidad } from "@/actions/ofertas-capacidad";
import { ESPACIO_SELECT_OPTIONS } from "@/lib/espacio-opciones";
import { plazasAsientoTotalesEnRuta } from "@/lib/capacidad/asientos";
import {
  tamanoBultoFijo,
  tamanosPermitidosParaVehiculo,
} from "@/lib/precio-bulto-limites";
import { plazasMaximasVehiculo } from "@/lib/vehiculo";
import type { OfertaCapacidad } from "@/types/database";
import { DRAFT_KEYS } from "@/lib/form-draft";
import { textoPrecioEntero } from "@/lib/precio-minimo";
import { scrollAlSiguienteVacio } from "@/lib/scroll-campo";
import { useFormDraft } from "@/lib/use-form-draft";

export function AnadirCapacidadForm({
  rutaId,
  ofertasExistentes,
  bultoPrincipalReservado = false,
  tipoVehiculo = null,
}: {
  rutaId: string;
  ofertasExistentes: OfertaCapacidad[];
  /** Solo true si hay reserva de bulto (ruta_directa), no de plazas. */
  bultoPrincipalReservado?: boolean;
  tipoVehiculo?: string | null;
}) {
  const router = useRouter();
  const { form, setForm, clear } = useFormDraft(DRAFT_KEYS.capacidad(rutaId), {
    tipo: "bulto" as "bulto" | "asiento",
    espacio_tamano: "",
    espacio_detalle: "",
    plazas_totales: "1",
    precio_neto: "",
  });
  const tipo = form.tipo;
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const yaMontado = useRef(false);
  const enviando = useRef(false);

  useEffect(() => {
    if (!yaMontado.current) {
      yaMontado.current = true;
      return;
    }
    const espera = window.setTimeout(() => {
      scrollAlSiguienteVacio(formRef.current);
    }, 80);
    return () => window.clearTimeout(espera);
  }, [tipo]);

  const plazasMax = plazasMaximasVehiculo(tipoVehiculo);
  const plazasUsadas = plazasAsientoTotalesEnRuta(ofertasExistentes);
  const plazasRestantes =
    plazasMax == null ? null : Math.max(0, plazasMax - plazasUsadas);
  const tipoElegido = plazasMax === 0 ? "bulto" : tipo;
  const opcionesEspacio = ESPACIO_SELECT_OPTIONS.filter((o) =>
    tamanosPermitidosParaVehiculo(tipoVehiculo).includes(o.value)
  );

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (enviando.current) return;
    enviando.current = true;
    setError(null);
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    formData.set("ruta_id", rutaId);
    formData.set("tipo", tipoElegido);
    const espacioFijo = tamanoBultoFijo(tipoVehiculo);
    if (tipoElegido === "bulto" && espacioFijo) {
      formData.set("espacio_tamano", espacioFijo);
    }

    let result: Awaited<ReturnType<typeof crearOfertaCapacidad>>;
    try {
      result = await crearOfertaCapacidad(formData);
    } finally {
      enviando.current = false;
      setLoading(false);
    }

    if (result.error) {
      setError(result.error);
      return;
    }

    clear();
    setForm({
      tipo: "bulto",
      espacio_tamano: "",
      espacio_detalle: "",
      plazas_totales: "1",
      precio_neto: "",
    });
    router.refresh();
  }

  return (
    <form ref={formRef} onSubmit={onSubmit} className="space-y-3">
      <p className="text-sm text-zinc-600">
        {bultoPrincipalReservado
          ? "El bulto principal ya está reservado. Puedes ofrecer espacio adicional en el mismo viaje."
          : "Puedes ofrecer más espacio en este viaje (bulto extra o más plazas)."}
      </p>

      <div
        className="flex gap-2"
        data-campo=""
      >
        <button
          type="button"
          onClick={() => setForm((prev) => ({ ...prev, tipo: "bulto" }))}
          className={[
            "flex-1 rounded-xl border px-3 py-2 text-sm font-medium",
            tipoElegido === "bulto"
              ? "border-emerald-600 bg-emerald-50 text-emerald-800"
              : "border-zinc-200 text-zinc-700",
          ].join(" ")}
        >
          Bulto extra
        </button>
        <button
          type="button"
          onClick={() => setForm((prev) => ({ ...prev, tipo: "asiento" }))}
          disabled={plazasRestantes !== null && plazasRestantes < 1}
          className={[
            "flex-1 rounded-xl border px-3 py-2 text-sm font-medium disabled:opacity-50",
            tipoElegido === "asiento"
              ? "border-emerald-600 bg-emerald-50 text-emerald-800"
              : "border-zinc-200 text-zinc-700",
          ].join(" ")}
        >
          {plazasRestantes == null || plazasMax == null
            ? "Plazas"
            : `Plazas (${plazasRestantes}/${plazasMax})`}
        </button>
      </div>

      {tipoElegido === "bulto" ? (
        <>
          {tamanoBultoFijo(tipoVehiculo) ? null : (
          <Select
            label="Espacio disponible"
            name="espacio_tamano"
            options={opcionesEspacio}
            required
            value={form.espacio_tamano}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, espacio_tamano: e.target.value }))
            }
          />
          )}
          <Textarea
            label="Detalle (opcional)"
            name="espacio_detalle"
            placeholder="Ej. hueco en maletero, sin apilar"
            value={form.espacio_detalle}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, espacio_detalle: e.target.value }))
            }
          />
        </>
      ) : (
        <Input
          label="Número de plazas"
          name="plazas_totales"
          type="number"
          min={1}
          max={plazasRestantes ?? undefined}
          value={form.plazas_totales}
          onChange={(e) =>
            setForm((prev) => ({ ...prev, plazas_totales: e.target.value }))
          }
          required
          hint={
            plazasRestantes == null
              ? undefined
              : `Máximo ${plazasRestantes} plazas más en este viaje.`
          }
        />
      )}

      <Input
        label="Precio neto (€)"
        name="precio_neto"
        type="number"
        inputMode="numeric"
        step="1"
        min="1"
        value={form.precio_neto}
        onChange={(e) =>
          setForm((prev) => ({
            ...prev,
            precio_neto: textoPrecioEntero(e.target.value),
          }))
        }
        required
        hint={
          tipoElegido === "asiento"
            ? "Precio por plaza; los gastos de gestión se añaden al publicar."
            : "Precio neto del bulto; los gastos de gestión se añaden al publicar."
        }
      />

      {error && <p className="text-sm text-red-600">{error}</p>}
      <Button type="submit" fullWidth disabled={loading}>
        {loading ? "Publicando…" : "Publicar oferta"}
      </Button>
    </form>
  );
}
