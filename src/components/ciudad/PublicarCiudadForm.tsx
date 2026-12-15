"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { crearRutaCiudad } from "@/actions/rutas-ciudad";
import { DeclaracionConductor } from "@/components/rutas/DeclaracionConductor";
import { MENSAJE_DECLARACION_CONDUCTOR } from "@/lib/declaracion-conductor";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { DatePickerInput, TimePickerInput } from "@/components/ui/PickerInput";
import { Select } from "@/components/ui/Select";
import { DesplegableCiudad } from "@/components/ciudad/DesplegableCiudad";
import {
  ETIQUETA_MUNICIPIO_URBANO,
  ciudadesParaDesplegable,
  ciudadUrbana,
  zonasParaDesplegable,
} from "@/lib/ciudad/zonas-burgos";
import { MAX_ASIENTOS_POR_VIAJE } from "@/lib/constants";
import { ESPACIO_SELECT_OPTIONS } from "@/lib/espacio-opciones";
import { DRAFT_KEYS } from "@/lib/form-draft";
import { textoPrecioEntero } from "@/lib/precio-minimo";
import { calcPrecioConComision, formatEur } from "@/lib/pricing";
import {
  tipoOfertaLlevaBulto,
  tipoOfertaLlevaPasajeros,
  type TipoOfertaRuta,
} from "@/lib/ruta-oferta";
import { scrollAlCampo, scrollAlSiguienteVacio } from "@/lib/scroll-campo";
import { ConectarBancoAlPublicar } from "@/components/stripe/ConectarBancoAlPublicar";
import { CamposIdentidadPago } from "@/components/cuenta/CamposIdentidadPago";
import { guardarIdentidadParaPagar } from "@/lib/guardar-identidad-pago";
import { MENSAJE_IDENTIDAD_PARA_PUBLICAR } from "@/lib/identidad-pago";
import { MENSAJE_SIN_BANCO_PARA_PUBLICAR } from "@/lib/stripe/conductor-cobro-mensajes";
import { cuentaHrefConVolver } from "@/lib/cuenta-volver";
import { useFormDraft } from "@/lib/use-form-draft";
import Link from "next/link";

const TIPOS: { value: TipoOfertaRuta; label: string }[] = [
  { value: "solo_bulto", label: "Solo para bulto" },
  { value: "solo_pasajeros", label: "Solo para pasajeros" },
  { value: "bulto_y_pasajeros", label: "Para bulto y pasajeros" },
];

type CiudadDraft = {
  ciudad: string;
  desde: string;
  hasta: string;
  fecha: string;
  hora: string;
  tipo: TipoOfertaRuta | "";
  espacio: string;
  precioBulto: string;
  plazas: string;
  precioPlaza: string;
  mascotas: "" | "si" | "no";
  declaracionAceptada: boolean;
};

const VACIO: CiudadDraft = {
  ciudad: "",
  desde: "",
  hasta: "",
  fecha: "",
  hora: "",
  tipo: "",
  espacio: "",
  precioBulto: "",
  plazas: "",
  precioPlaza: "",
  mascotas: "",
  declaracionAceptada: false,
};

function botonClase(activo: boolean): string {
  return [
    "min-h-11 flex-1 rounded-xl border px-2 py-2 text-sm font-semibold leading-snug transition-colors",
    activo
      ? "border-emerald-600 bg-emerald-50 text-emerald-800"
      : "border-zinc-200 bg-white text-zinc-700 hover:border-zinc-300",
  ].join(" ");
}

export function PublicarCiudadForm({
  bancoListo = false,
  bancoAccountId = null,
  mostrarAvisoIdentidad = false,
  identidadInicial = { phone: "", documento_identidad: "" },
}: {
  bancoListo?: boolean;
  bancoAccountId?: string | null;
  mostrarAvisoIdentidad?: boolean;
  identidadInicial?: { phone: string; documento_identidad: string };
} = {}) {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const identidadRef = useRef<HTMLDivElement>(null);
  const { form, setForm, ready, clear } = useFormDraft(
    DRAFT_KEYS.nuevaCiudad,
    VACIO
  );
  const [error, setError] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [bancoOk, setBancoOk] = useState(bancoListo);
  const [faltaIdentidad, setFaltaIdentidad] = useState(mostrarAvisoIdentidad);
  const [telefono, setTelefono] = useState(identidadInicial.phone ?? "");
  const [documento, setDocumento] = useState(
    identidadInicial.documento_identidad ?? ""
  );
  const [errorTelefono, setErrorTelefono] = useState<string | null>(null);
  const [errorDocumento, setErrorDocumento] = useState<string | null>(null);
  const [errorIdentidad, setErrorIdentidad] = useState<string | null>(null);

  useEffect(() => {
    setBancoOk(bancoListo);
  }, [bancoListo]);

  useEffect(() => {
    setFaltaIdentidad(mostrarAvisoIdentidad);
  }, [mostrarAvisoIdentidad]);

  useEffect(() => {
    if (!form.mascotas) return;
    try {
      sessionStorage.removeItem("transporte-social-quedar-banco");
    } catch {
      // sessionStorage no disponible
    }
    const espera = window.setTimeout(() => {
      scrollAlSiguienteVacio(formRef.current);
    }, 80);
    return () => window.clearTimeout(espera);
  }, [form.mascotas]);

  const actual = ciudadUrbana(form.ciudad);
  const opcionesZona = actual ? zonasParaDesplegable(actual) : [];
  const opcionesCiudad = ciudadesParaDesplegable();
  const llevaBulto = tipoOfertaLlevaBulto(form.tipo);
  const llevaPlaza = tipoOfertaLlevaPasajeros(form.tipo);
  const visibleBulto = form.precioBulto
    ? calcPrecioConComision(Number(form.precioBulto) || 0)
    : 0;
  const visiblePlaza = form.precioPlaza
    ? calcPrecioConComision(Number(form.precioPlaza) || 0)
    : 0;

  function patch(parcial: Partial<CiudadDraft>) {
    setForm((prev) => ({ ...prev, ...parcial }));
  }

  async function publicar() {
    if (enviando) return;
    if (!actual) {
      setError("Elige el municipio.");
      return;
    }
    if (!form.declaracionAceptada) {
      setError(MENSAJE_DECLARACION_CONDUCTOR);
      return;
    }
    if (!bancoOk) {
      setError(MENSAJE_SIN_BANCO_PARA_PUBLICAR);
      window.setTimeout(() => {
        const banco = document.getElementById("conectar-banco");
        if (banco) scrollAlCampo(banco);
      }, 80);
      return;
    }
    setError("");
    setEnviando(true);

    if (faltaIdentidad) {
      setErrorTelefono(null);
      setErrorDocumento(null);
      setErrorIdentidad(null);
      const guardado = await guardarIdentidadParaPagar(telefono, documento);
      if (!guardado.ok) {
        setErrorTelefono(guardado.errorTelefono ?? null);
        setErrorDocumento(guardado.errorDocumento ?? null);
        setErrorIdentidad(guardado.error ?? null);
        setError(
          guardado.error ??
            "Revisa el teléfono y el DNI antes de publicar."
        );
        setEnviando(false);
        if (identidadRef.current) scrollAlCampo(identidadRef.current);
        return;
      }
    }

    const formData = new FormData();
    formData.set("ciudad", actual.id);
    formData.set("desde", form.desde);
    formData.set("hasta", form.hasta);
    formData.set("fecha_salida", form.fecha);
    formData.set("hora_salida", form.hora);
    formData.set("tipo_oferta", form.tipo);
    formData.set("espacio_tamano", form.espacio);
    formData.set("precio_neto", form.precioBulto);
    formData.set("plazas_acompanante", form.plazas);
    formData.set("precio_neto_plaza", form.precioPlaza);
    formData.set("acepta_mascotas", form.mascotas);
    formData.set("declaracion_conductor", "1");
    try {
      const result = await crearRutaCiudad(formData);
      if ("error" in result && result.error) {
        const esIdentidad =
          result.error.includes("teléfono") ||
          result.error.includes("DNI") ||
          result.error === MENSAJE_IDENTIDAD_PARA_PUBLICAR;
        if (esIdentidad) {
          setFaltaIdentidad(true);
          setError(MENSAJE_IDENTIDAD_PARA_PUBLICAR);
          setEnviando(false);
          window.setTimeout(() => {
            if (identidadRef.current) scrollAlCampo(identidadRef.current);
          }, 80);
          return;
        }
        setError(result.error);
        setEnviando(false);
        return;
      }
      if ("id" in result && result.id) {
        clear();
        router.push(`/rutas/${result.id}`);
        router.refresh();
        return;
      }
      setError("No se pudo publicar el trayecto.");
      setEnviando(false);
    } catch {
      setError("No se pudo publicar el trayecto.");
      setEnviando(false);
    }
  }

  if (!ready) {
    return <p className="text-sm text-zinc-500">Cargando…</p>;
  }

  return (
    <form
      ref={formRef}
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        void publicar();
      }}
    >
      <DesplegableCiudad
        label={ETIQUETA_MUNICIPIO_URBANO}
        value={actual?.id ?? ""}
        options={opcionesCiudad}
        placeholder="Selecciona o empieza a escribir…"
        onChange={(v) => {
          patch({ ciudad: v, desde: "", hasta: "" });
        }}
      />
      <DesplegableCiudad
        label="Desde"
        placeholder="Barrio o polígono"
        value={form.desde}
        options={opcionesZona}
        disabled={!actual}
        onChange={(v) => patch({ desde: v })}
      />
      <DesplegableCiudad
        label="Hasta"
        placeholder="Barrio o polígono"
        value={form.hasta}
        options={opcionesZona}
        disabled={!actual}
        onChange={(v) => patch({ hasta: v })}
      />
      <DatePickerInput
        label="Día"
        value={form.fecha}
        onChange={(v) => patch({ fecha: v })}
        required
      />
      <TimePickerInput
        label="Hora"
        value={form.hora}
        onChange={(v) => patch({ hora: v })}
        required
      />

      <div
        className="space-y-2"
        data-campo=""
        {...(!form.tipo ? { "data-campo-vacio": "" } : {})}
      >
        <p className="text-sm font-medium text-zinc-800">
          ¿Qué ofreces en este trayecto?
        </p>
        <div className="flex flex-col gap-2 sm:flex-row">
          {TIPOS.map((opcion) => (
            <button
              key={opcion.value}
              type="button"
              onClick={() => patch({ tipo: opcion.value })}
              className={botonClase(form.tipo === opcion.value)}
            >
              {opcion.label}
            </button>
          ))}
        </div>
      </div>

      {llevaBulto && (
        <>
          <Select
            label="Espacio para el bulto"
            placeholder="Elige una opción"
            value={form.espacio}
            options={ESPACIO_SELECT_OPTIONS}
            required
            onChange={(e) => patch({ espacio: e.target.value })}
          />
          <Input
            label="Precio por el porte del bulto"
            hint="Solo euros enteros"
            type="number"
            inputMode="numeric"
            min="1"
            step="1"
            required
            value={form.precioBulto}
            onChange={(e) =>
              patch({ precioBulto: textoPrecioEntero(e.target.value) })
            }
          />
          {visibleBulto > 0 && (
            <p className="rounded-xl bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
              Precio visible para quien reserve el bulto:{" "}
              <strong>{formatEur(visibleBulto)}</strong>
            </p>
          )}
        </>
      )}

      {llevaPlaza && (
        <>
          <div
            className="space-y-3"
            data-campo=""
            {...(!form.plazas ? { "data-campo-vacio": "" } : {})}
          >
            <p className="text-sm font-medium text-zinc-800">
              Plazas (máximo {MAX_ASIENTOS_POR_VIAJE})
            </p>
            <div className="flex gap-2">
              {([1, 2, 3] as const).map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => patch({ plazas: String(n) })}
                  className={botonClase(form.plazas === String(n))}
                >
                  {n}
                </button>
              ))}
            </div>
          </div>
          <Input
            label="Precio por acompañante"
            hint="Solo euros enteros"
            type="number"
            inputMode="numeric"
            min="1"
            step="1"
            required
            value={form.precioPlaza}
            onChange={(e) =>
              patch({ precioPlaza: textoPrecioEntero(e.target.value) })
            }
          />
          {visiblePlaza > 0 && (
            <p className="rounded-xl bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
              Precio visible por acompañante:{" "}
              <strong>{formatEur(visiblePlaza)}</strong>
            </p>
          )}
        </>
      )}

      {(llevaBulto || llevaPlaza) && (
        <ConectarBancoAlPublicar
          payoutsEnabled={bancoListo}
          onListoChange={setBancoOk}
          accountId={bancoAccountId}
          returnPath="/ciudad/nueva"
        />
      )}

      <div
        className="space-y-2"
        data-campo=""
        {...(!form.mascotas ? { "data-campo-vacio": "" } : {})}
      >
        <p className="text-sm font-medium text-zinc-800">
          ¿Aceptas mascotas en este trayecto?
        </p>
        <div className="flex gap-2">
          {(
            [
              ["si", "Sí, acompañadas"],
              ["no", "No"],
            ] as const
          ).map(([value, texto]) => (
            <button
              key={value}
              type="button"
              onClick={() => patch({ mascotas: value })}
              className={botonClase(form.mascotas === value)}
            >
              {texto}
            </button>
          ))}
        </div>
      </div>

      <DeclaracionConductor
        aceptada={form.declaracionAceptada}
        onChange={(v) => patch({ declaracionAceptada: v })}
      />
      {faltaIdentidad && (
        <div
          ref={identidadRef}
          className="space-y-3 rounded-xl border border-amber-200 bg-amber-50 px-3 py-3"
          data-campo=""
          {...(!telefono.trim() || !documento.trim()
            ? { "data-campo-vacio": "" }
            : {})}
          {...(errorTelefono || errorDocumento || errorIdentidad
            ? { "data-campo-error": "" }
            : {})}
        >
          <p className="text-sm font-semibold text-zinc-900">
            Teléfono y DNI/NIE (obligatorio para publicar)
          </p>
          <p className="text-sm text-zinc-700">
            No lo pedimos por capricho: la normativa lo exige y sirve para la
            seguridad y confianza de quien viaja o envía un bulto.
          </p>
          <CamposIdentidadPago
            telefono={telefono}
            documento={documento}
            errorTelefono={errorTelefono}
            errorDocumento={errorDocumento}
            onTelefono={(v) => {
              setTelefono(v);
              if (errorTelefono) setErrorTelefono(null);
            }}
            onDocumento={(v) => {
              setDocumento(v);
              if (errorDocumento) setErrorDocumento(null);
            }}
          />
          {errorIdentidad ? (
            <p className="text-sm text-red-600">{errorIdentidad}</p>
          ) : null}
          <p className="text-xs text-zinc-600">
            También puedes rellenarlo en{" "}
            <Link
              href={`${cuentaHrefConVolver("/ciudad/nueva")}#identidad`}
              className="font-semibold text-emerald-800 underline"
            >
              Mi cuenta → Identidad
            </Link>
            .
          </p>
        </div>
      )}
      {error && (
        <p className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-800">
          {error}
          {error.includes("DNI") || error.includes("teléfono") ? (
            <>
              {" "}
              <Link
                href={`${cuentaHrefConVolver("/ciudad/nueva")}#identidad`}
                className="font-semibold underline"
              >
                Ir a Identidad
              </Link>
            </>
          ) : null}
        </p>
      )}
      <div data-scroll-fin="">
        <Button type="submit" fullWidth disabled={enviando}>
          {enviando ? "Publicando…" : "Publicar trayecto"}
        </Button>
      </div>
    </form>
  );
}
