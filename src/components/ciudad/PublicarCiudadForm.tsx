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
import { plazasMaximasVehiculo, plazasOfrecidasValidas } from "@/lib/vehiculo";
import { CampoPlazasPublicar } from "@/components/rutas/CampoPlazasPublicar";
import { CampoSobrePublicar } from "@/components/rutas/CampoSobrePublicar";
import { ESPACIO_SELECT_OPTIONS } from "@/lib/espacio-opciones";
import { DRAFT_KEYS } from "@/lib/form-draft";
import {
  mensajePrecioMinimo,
  precioMinimoDesdeMetros,
  precioVisiblePorDebajo,
  textoPrecioEntero,
} from "@/lib/precio-minimo";
import {
  errorSiPrecioBultoFueraDeRango,
  indiceTamano,
  KM_REFERENCIA_CIUDAD,
  netoMaximoDesdePublicado,
  netoMinimoDesdePublicado,
  rangoPrecioVisibleBulto,
  sugerirNetoRecomendado,
  sugerirNetoTamanoInferior,
  tamanoBultoFijo,
  tamanosPermitidosParaVehiculo,
} from "@/lib/precio-bulto-limites";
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
  sobre: boolean;
  precioSobre: string;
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
  sobre: false,
  precioSobre: "",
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
  tipoVehiculo = null,
}: {
  bancoListo?: boolean;
  bancoAccountId?: string | null;
  mostrarAvisoIdentidad?: boolean;
  identidadInicial?: { phone: string; documento_identidad: string };
  tipoVehiculo?: string | null;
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
  const [faltaIdentidad, setFaltaIdentidad] = useState(mostrarAvisoIdentidad);
  const [telefono, setTelefono] = useState(identidadInicial.phone ?? "");
  const [documento, setDocumento] = useState(
    identidadInicial.documento_identidad ?? ""
  );
  const [errorTelefono, setErrorTelefono] = useState<string | null>(null);
  const [errorDocumento, setErrorDocumento] = useState<string | null>(null);
  const [errorIdentidad, setErrorIdentidad] = useState<string | null>(null);
  /** Tamaños inferiores al principal → neto en euros (string). */
  const [extrasBulto, setExtrasBulto] = useState<Record<string, string>>({});

  const kmCiudad = KM_REFERENCIA_CIUDAD;
  const minimoVisible = precioMinimoDesdeMetros(kmCiudad * 1000);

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
  const neto = Number.parseInt(form.precioBulto, 10) || 0;
  const publicado = neto > 0 ? calcPrecioConComision(neto) : 0;
  const netoPlaza = Number.parseInt(form.precioPlaza, 10) || 0;
  const visiblePlaza = netoPlaza > 0 ? calcPrecioConComision(netoPlaza) : 0;
  const netoSobre = Number.parseInt(form.precioSobre, 10) || 0;
  const visibleSobre = netoSobre > 0 ? calcPrecioConComision(netoSobre) : 0;

  const plazasMax = plazasMaximasVehiculo(tipoVehiculo);
  const tiposOferta = TIPOS.filter((opcion) =>
    plazasMax !== 0 ? true : opcion.value === "solo_bulto"
  );
  const tamanosOk = tamanosPermitidosParaVehiculo(tipoVehiculo);
  const espacioFijo = tamanoBultoFijo(tipoVehiculo);
  const opcionesEspacio = ESPACIO_SELECT_OPTIONS.filter((o) =>
    tamanosOk.includes(o.value)
  );

  useEffect(() => {
    if (espacioFijo) {
      if (form.espacio !== espacioFijo) {
        setForm((prev) => ({ ...prev, espacio: espacioFijo }));
      }
      return;
    }
    if (
      form.espacio &&
      !tamanosOk.includes(form.espacio as (typeof tamanosOk)[number])
    ) {
      setForm((prev) => ({ ...prev, espacio: "" }));
    }
    if (plazasMaximasVehiculo(tipoVehiculo) === 0 && form.tipo !== "solo_bulto") {
      setForm((prev) => ({ ...prev, tipo: "solo_bulto", plazas: "" }));
    }
    // Solo al cambiar el vehículo / tamaños permitidos.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tipoVehiculo]);

  function patch(parcial: Partial<CiudadDraft>) {
    setForm((prev) => ({ ...prev, ...parcial }));
  }

  function avisoPrecioBultoRango(publicadoPrecio: number): string | null {
    if (!form.espacio || publicadoPrecio <= 0) return null;
    return errorSiPrecioBultoFueraDeRango({
      tamano: form.espacio,
      km: kmCiudad,
      precioVisible: publicadoPrecio,
      tipoVehiculo,
    });
  }

  function avisoPrecioBajo(publicadoPrecio: number): string | null {
    if (
      publicadoPrecio <= 0 ||
      !precioVisiblePorDebajo(publicadoPrecio, minimoVisible)
    ) {
      return null;
    }
    return mensajePrecioMinimo(minimoVisible, kmCiudad);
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
    if (llevaBulto && form.espacio && publicado > 0) {
      const aviso =
        avisoPrecioBajo(publicado) ?? avisoPrecioBultoRango(publicado);
      if (aviso) {
        setError(aviso);
        return;
      }
      for (const [tam, n] of Object.entries(extrasBulto)) {
        const netoE = Number.parseInt(n, 10) || 0;
        if (netoE <= 0) continue;
        const pubE = calcPrecioConComision(netoE);
        const avisoE =
          avisoPrecioBajo(pubE) ??
          errorSiPrecioBultoFueraDeRango({
            tamano: tam,
            km: kmCiudad,
            precioVisible: pubE,
            tipoVehiculo,
          });
        if (avisoE) {
          setError(`${tam}: ${avisoE}`);
          return;
        }
      }
    }
    if (llevaPlaza) {
      const plazasElegidas = Number(form.plazas);
      if (!plazasOfrecidasValidas(tipoVehiculo, plazasElegidas)) {
        setError(
          plazasMax === 1
            ? "En moto solo puedes ofrecer 1 plaza."
            : "Marca cuántas plazas ofreces."
        );
        return;
      }
    }
    if (llevaPlaza && visiblePlaza > 0) {
      const bajoPlaza = avisoPrecioBajo(visiblePlaza);
      if (bajoPlaza) {
        setError(bajoPlaza);
        return;
      }
    }
    if (!form.tipo && !form.sobre) {
      setError("Marca si ofreces bulto, pasajeros o las dos cosas.");
      return;
    }
    if (form.sobre) {
      if (netoSobre <= 0) {
        setError("Indica el precio del sobre o cajita muy pequeña.");
        return;
      }
      const bajoSobre = avisoPrecioBajo(visibleSobre);
      if (bajoSobre) {
        setError(bajoSobre);
        return;
      }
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
    formData.set("espacio_tamano", espacioFijo ?? form.espacio);
    formData.set("precio_neto", form.precioBulto);
    formData.set("plazas_acompanante", form.plazas);
    formData.set("precio_neto_plaza", form.precioPlaza);
    if (form.sobre) {
      formData.set("lleva_sobre", "1");
      formData.set("precio_neto_sobre", form.precioSobre);
    }
    const extrasLista = Object.entries(extrasBulto)
      .map(([tamano, n]) => {
        const escrito = n.trim();
        if (escrito !== "") {
          return { tamano, neto: Number(escrito) };
        }
        const bruto =
          sugerirNetoTamanoInferior({
            netoMayor: neto,
            tamanoMayor: form.espacio,
            tamanoInferior: tamano,
          }) ?? 1;
        const rango = rangoPrecioVisibleBulto({
          tamano,
          km: kmCiudad,
          tipoVehiculo,
        });
        const netoMin = rango
          ? netoMinimoDesdePublicado(rango.minVisible)
          : 1;
        const tope = rango
          ? netoMaximoDesdePublicado(rango.maxVisible)
          : null;
        let sugerido = bruto;
        if (tope != null && sugerido >= tope) {
          sugerido = Math.max(netoMin, Math.round((netoMin + tope) / 2));
        } else if (sugerido < netoMin) {
          sugerido = netoMin;
        }
        return { tamano, neto: sugerido };
      })
      .filter((f) => Number.isFinite(f.neto) && f.neto > 0);
    if (extrasLista.length > 0) {
      formData.set("precios_bulto_json", JSON.stringify(extrasLista));
    }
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

  const espacioElegido = espacioFijo ?? form.espacio;
  const recomendadoPorte =
    espacioElegido && kmCiudad > 0
      ? sugerirNetoRecomendado({
          tamano: espacioElegido,
          km: kmCiudad,
          tipoVehiculo,
        })
      : null;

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
        {...(!form.tipo && !form.sobre ? { "data-campo-vacio": "" } : {})}
      >
        <p className="text-sm font-medium text-zinc-800">
          ¿Qué ofreces en este trayecto?
        </p>
        <div className="flex flex-col gap-2 sm:flex-row">
          {tiposOferta.map((opcion) => (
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

      <CampoSobrePublicar
        marcado={Boolean(form.sobre)}
        precio={form.precioSobre ?? ""}
        onMarcado={(sobre) => patch({ sobre })}
        onPrecio={(precioSobre) => patch({ precioSobre })}
        avisoPrecio={form.sobre ? avisoPrecioBajo(visibleSobre) : null}
      />

      {llevaBulto && (
        <>
          {espacioFijo ? null : (
            <>
          <Select
            soloEleccion
            noScrollAlAbrir
            noSaltarAlRellenar
            name="espacio_tamano"
            label="Detalla el espacio del que dispones:"
            options={opcionesEspacio}
            placeholder={
              opcionesEspacio.length === 4
                ? "Escoge 1 de estos 4"
                : `Escoge 1 de estos ${opcionesEspacio.length}`
            }
            required
            value={form.espacio}
            onChange={(e) => {
              patch({ espacio: e.target.value });
              window.setTimeout(() => {
                const precio = document.querySelector<HTMLElement>(
                  'input[name="precio_neto"]'
                );
                if (!precio) return;
                const campo = precio.closest("[data-campo]");
                if (campo instanceof HTMLElement) {
                  scrollAlCampo(campo);
                }
              }, 80);
            }}
          />
          {tipoVehiculo ? (
            <p className="text-xs text-zinc-600">
              {opcionesEspacio.length <= 1
                ? "Con el vehículo que tienes registrado solo puedes ofrecer este tamaño. Si tienes uno más grande, cámbialo en Datos del vehículo."
                : "Según tu vehículo solo puedes ofrecer estos tamaños. Es un viaje que ya haces: el porte es un ingreso extra, no una mudanza a precio de empresa."}
            </p>
          ) : null}
            </>
          )}
          <Input
            name="precio_neto"
            label="PON PRECIO AL PORTE"
            type="number"
            inputMode="numeric"
            min="1"
            step="1"
            required
            placeholder={
              recomendadoPorte != null
                ? `Precio recomendado ${recomendadoPorte} €`
                : undefined
            }
            value={form.precioBulto}
            error={
              avisoPrecioBajo(publicado) ??
              avisoPrecioBultoRango(publicado) ??
              undefined
            }
            onChange={(e) =>
              patch({ precioBulto: textoPrecioEntero(e.target.value) })
            }
          />
          {publicado > 0 &&
          !avisoPrecioBajo(publicado) &&
          !avisoPrecioBultoRango(publicado) ? (
            <p className="text-xs text-zinc-600">
              (Precio que verá quien reserve {formatEur(publicado)})
            </p>
          ) : null}
          {form.espacio &&
            neto > 0 &&
            tamanosOk.some((t) => indiceTamano(t) < indiceTamano(form.espacio)) && (
              <div className="space-y-2 rounded-xl border border-zinc-200 bg-zinc-50/80 p-3">
                <p className="text-sm font-semibold text-zinc-800">
                  ¿También aceptas bultos más pequeños? (opcional)
                </p>
                {tamanosOk
                  .filter(
                    (t) => indiceTamano(t) < indiceTamano(form.espacio)
                  )
                  .map((tam) => {
                    const activo = Object.prototype.hasOwnProperty.call(
                      extrasBulto,
                      tam
                    );
                    const sugeridoBruto =
                      sugerirNetoTamanoInferior({
                        netoMayor: neto,
                        tamanoMayor: form.espacio,
                        tamanoInferior: tam,
                      }) ?? 1;
                    const rangoTam = rangoPrecioVisibleBulto({
                      tamano: tam,
                      km: kmCiudad,
                      tipoVehiculo,
                    });
                    const netoMinTam = rangoTam
                      ? netoMinimoDesdePublicado(rangoTam.minVisible)
                      : 1;
                    const netoMaxTam = rangoTam
                      ? netoMaximoDesdePublicado(rangoTam.maxVisible)
                      : null;
                    let sugerido = sugeridoBruto;
                    if (netoMaxTam != null && sugerido >= netoMaxTam) {
                      sugerido = Math.max(
                        netoMinTam,
                        Math.round((netoMinTam + netoMaxTam) / 2)
                      );
                    } else if (sugerido < netoMinTam) {
                      sugerido = netoMinTam;
                    }
                    const textoExtra = String(extrasBulto[tam] ?? "").trim();
                    const netoExtra =
                      Number.parseInt(
                        textoExtra !== "" ? textoExtra : String(sugerido),
                        10
                      ) || 0;
                    const publicadoExtra =
                      netoExtra > 0 ? calcPrecioConComision(netoExtra) : 0;
                    const avisoExtra =
                      publicadoExtra > 0
                        ? avisoPrecioBajo(publicadoExtra) ??
                          errorSiPrecioBultoFueraDeRango({
                            tamano: tam,
                            km: kmCiudad,
                            precioVisible: publicadoExtra,
                            tipoVehiculo,
                          })
                        : null;
                    return (
                      <div key={tam} className="space-y-1">
                        <label className="flex items-center gap-2 text-sm text-zinc-800">
                          <input
                            type="checkbox"
                            checked={activo}
                            onChange={(e) => {
                              setExtrasBulto((prev) => {
                                const next = { ...prev };
                                if (e.target.checked) {
                                  next[tam] = "";
                                } else {
                                  delete next[tam];
                                }
                                return next;
                              });
                            }}
                          />
                          {tam}
                        </label>
                        {activo ? (
                          <>
                            <Input
                              label="Pon tu precio"
                              placeholder={`Precio recomendado ${sugerido} €`}
                              type="number"
                              inputMode="numeric"
                              min="1"
                              step="1"
                              value={extrasBulto[tam] ?? ""}
                              error={avisoExtra ?? undefined}
                              onChange={(e) =>
                                setExtrasBulto((prev) => ({
                                  ...prev,
                                  [tam]: textoPrecioEntero(e.target.value),
                                }))
                              }
                            />
                            {publicadoExtra > 0 && !avisoExtra ? (
                              <p className="text-xs text-zinc-600">
                                (Precio que verá quien reserve{" "}
                                {formatEur(publicadoExtra)})
                              </p>
                            ) : null}
                          </>
                        ) : null}
                      </div>
                    );
                  })}
              </div>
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
            <CampoPlazasPublicar
              value={form.plazas}
              onChange={(valor) => patch({ plazas: valor })}
              tope={plazasMax}
              botonClase={botonClase}
            />
          </div>
          <Input
            name="precio_neto_plaza"
            label="PRECIO POR ACOMPAÑANTE"
            type="number"
            inputMode="numeric"
            min="1"
            step="1"
            required
            placeholder={`Precio recomendado ${netoMinimoDesdePublicado(minimoVisible)} €`}
            value={form.precioPlaza}
            error={avisoPrecioBajo(visiblePlaza) ?? undefined}
            onChange={(e) =>
              patch({ precioPlaza: textoPrecioEntero(e.target.value) })
            }
          />
          {visiblePlaza > 0 && !avisoPrecioBajo(visiblePlaza) ? (
            <p className="text-xs text-zinc-600">
              (Precio que verá quien reserve {formatEur(visiblePlaza)})
            </p>
          ) : null}
        </>
      )}

      {(llevaBulto || llevaPlaza || form.sobre) && (
        <ConectarBancoAlPublicar
          payoutsEnabled={bancoListo}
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
