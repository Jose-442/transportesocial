"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { CUENTA_BTN_SECONDARY } from "@/components/cuenta/cuenta-ui";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { actualizarVehiculo } from "@/actions/cuenta";
import {
  hrefTrasGuardarVehiculo,
  parseCuentaVolver,
} from "@/lib/cuenta-volver";
import { DRAFT_KEYS } from "@/lib/form-draft";
import { scrollAlSiguienteVacio } from "@/lib/scroll-campo";
import { useFormDraft } from "@/lib/use-form-draft";
import {
  DISTINTIVO_AMBIENTAL_OPTIONS,
  ERROR_CAMBIO_VEHICULO_CON_VIAJE,
  TIPO_VEHICULO_OPTIONS,
  VEHICULO_ANIO_OPTIONS,
  vehiculoPideFichaCompleta,
} from "@/lib/vehiculo";
import type { Profile } from "@/types/database";

export function EditarVehiculoForm({
  vehiculoInicial,
  volverTrasGuardar = null,
  bloqueado = false,
}: {
  vehiculoInicial: Pick<
    Profile,
    | "vehiculo_marca"
    | "vehiculo_modelo"
    | "vehiculo_anio"
    | "distintivo_ambiental"
    | "vehiculo_matricula"
    | "vehiculo_tipo"
  >;
  volverTrasGuardar?: string | null;
  bloqueado?: boolean;
}) {
  const { form, setForm, clear } = useFormDraft(DRAFT_KEYS.editarVehiculo, {
    tipo: vehiculoInicial.vehiculo_tipo ?? "",
    marca: vehiculoInicial.vehiculo_marca ?? "",
    modelo: vehiculoInicial.vehiculo_modelo ?? "",
    matricula: vehiculoInicial.vehiculo_matricula ?? "",
    anio: vehiculoInicial.vehiculo_anio
      ? String(vehiculoInicial.vehiculo_anio)
      : "",
    distintivo: vehiculoInicial.distintivo_ambiental ?? "",
  });
  const { tipo, marca, modelo, matricula, anio, distintivo } = form;
  const pideFicha = vehiculoPideFichaCompleta(tipo);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [errorTipo, setErrorTipo] = useState<string | null>(null);
  const formRef = useRef<HTMLFormElement>(null);

  function tocarCampo<K extends keyof typeof form>(campo: K, valor: string) {
    setForm((prev) => ({ ...prev, [campo]: valor }));
    if (error) setError(null);
    if (campo === "tipo" && errorTipo) setErrorTipo(null);
  }

  useEffect(() => {
    const volver = new URLSearchParams(window.location.search).get("volver");
    if (!volver) return;
    const espera = window.setTimeout(() => {
      scrollAlSiguienteVacio(formRef.current);
    }, 300);
    return () => window.clearTimeout(espera);
  }, []);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (bloqueado) {
      setError(ERROR_CAMBIO_VEHICULO_CON_VIAJE);
      return;
    }
    setLoading(true);
    setError(null);
    setErrorTipo(null);

    if (!tipo) {
      setLoading(false);
      setErrorTipo("Selecciona el tipo de vehículo.");
      return;
    }

    const result = await actualizarVehiculo({
      marca,
      modelo,
      anio,
      distintivo,
      matricula,
      tipo,
    });
    setLoading(false);

    if (result.error) {
      setError(result.error);
      return;
    }

    const volverEnUrl = parseCuentaVolver(
      new URLSearchParams(window.location.search).get("volver") ?? undefined
    );
    const destino =
      volverTrasGuardar ||
      (volverEnUrl ? hrefTrasGuardarVehiculo(volverEnUrl) : null) ||
      "/publicar?desde=vehiculo";

    clear();
    sessionStorage.setItem("transporte-social-desde-vehiculo", "1");
    window.location.assign(destino);
  }

  return (
    <form
      ref={formRef}
      onSubmit={onSubmit}
      noValidate
      className="space-y-3"
      data-salto-solo-desplegable=""
    >
      {bloqueado ? (
        <p className="text-sm text-zinc-700">{ERROR_CAMBIO_VEHICULO_CON_VIAJE}</p>
      ) : null}
      <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
        <Select
          label="Tipo de vehículo"
          value={tipo}
          onChange={(e) => tocarCampo("tipo", e.target.value)}
          options={TIPO_VEHICULO_OPTIONS}
          error={errorTipo ?? undefined}
          nativo
          required
          disabled={bloqueado}
        />
        {pideFicha ? (
          <>
            <Input
              label="Marca"
              value={marca}
              onChange={(e) => tocarCampo("marca", e.target.value)}
              placeholder="Ej. Ford"
              required
              maxLength={60}
              disabled={bloqueado}
            />
            <Input
              label="Modelo"
              value={modelo}
              onChange={(e) => tocarCampo("modelo", e.target.value)}
              placeholder="Ej. Transit"
              required
              maxLength={60}
              disabled={bloqueado}
              error={
                error === "Indica el modelo del vehículo." ? error : undefined
              }
            />
            <Input
              label="Matrícula"
              value={matricula}
              onChange={(e) =>
                tocarCampo("matricula", e.target.value.toUpperCase())
              }
              placeholder="1234BCD"
              required
              maxLength={12}
              autoCapitalize="characters"
              spellCheck={false}
              disabled={bloqueado}
              hint="Dato privado y protegido. Tu matrícula nunca se mostrará públicamente. Solo para verificar la seguridad del viaje."
            />
            <Select
              label="Año de matriculación"
              value={anio}
              onChange={(e) => tocarCampo("anio", e.target.value)}
              options={VEHICULO_ANIO_OPTIONS}
              nativo
              required
              disabled={bloqueado}
            />
            <Select
              label="Distintivo ambiental"
              value={distintivo}
              onChange={(e) => tocarCampo("distintivo", e.target.value)}
              options={DISTINTIVO_AMBIENTAL_OPTIONS}
              nativo
              required
              disabled={bloqueado}
            />
          </>
        ) : tipo === "bici" ? (
          <p className="text-sm text-zinc-600 lg:col-span-2">
            Con la bicicleta no hace falta matrícula, marca, modelo, año ni
            distintivo.
          </p>
        ) : null}
      </div>
      {error && error !== "Indica el modelo del vehículo." && (
        <p className="text-sm text-red-600">{error}</p>
      )}
      {!bloqueado ? (
        <div data-scroll-fin="">
          <Button
            type="submit"
            variant="secondary"
            fullWidth
            className={CUENTA_BTN_SECONDARY}
            disabled={loading}
          >
            {loading ? "Guardando…" : "Guardar vehículo"}
          </Button>
        </div>
      ) : null}
    </form>
  );
}
