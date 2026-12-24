"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Input } from "@/components/ui/Input";
import { MunicipioAutocomplete } from "@/components/ui/MunicipioAutocomplete";
import { etiquetaMunicipio, resolverMunicipio } from "@/lib/municipios-espana";
import { DatePickerInput, TimePickerInput } from "@/components/ui/PickerInput";
import { Select } from "@/components/ui/Select";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { crearRuta } from "@/actions/rutas";
import { DeclaracionConductor } from "@/components/rutas/DeclaracionConductor";
import { MENSAJE_DECLARACION_CONDUCTOR } from "@/lib/declaracion-conductor";
import { cerrarSesionCliente } from "@/lib/cerrar-sesion-cliente";
import { cuentaHrefConVolver } from "@/lib/cuenta-volver";
import { guardarIdentidadParaPagar } from "@/lib/guardar-identidad-pago";
import { AsientosLibresDots } from "@/components/capacidad/AsientosLibresDots";
import { scrollAlCampo, scrollAlSiguienteVacio } from "@/lib/scroll-campo";
import { plazasMaximasVehiculo, plazasOfrecidasValidas } from "@/lib/vehiculo";
import { CampoPlazasPublicar } from "@/components/rutas/CampoPlazasPublicar";
import { CampoSobrePublicar } from "@/components/rutas/CampoSobrePublicar";
import { ESPACIO_SELECT_OPTIONS } from "@/lib/espacio-opciones";
import { calcPrecioConComision, formatEur } from "@/lib/pricing";
import {
  mensajePrecioMinimo,
  precioEntero,
  precioVisiblePorDebajo,
  textoPrecioEntero,
} from "@/lib/precio-minimo";
import { usePrecioMinimoCarretera } from "@/components/rutas/usePrecioMinimoCarretera";
import { useAvisoTiemposParadas } from "@/components/rutas/useAvisoTiemposParadas";
import { combineDateAndTime } from "@/lib/datetime-form";
import { sincronizarCuentaBorradores } from "@/lib/draft-cuenta";
import {
  clearDraft,
  DRAFT_KEYS,
  EMPTY_NUEVA_RUTA_DRAFT,
  loadOwnedDraft,
  normalizeNuevaRutaDraft,
  type NuevaRutaDraft,
  saveOwnedDraft,
} from "@/lib/form-draft";
import { useFormDraft } from "@/lib/use-form-draft";
import {
  tipoOfertaLlevaBulto,
  tipoOfertaLlevaPasajeros,
  type TipoOfertaRuta,
} from "@/lib/ruta-oferta";
import {
  MAX_PARADAS_INTERMEDIAS,
  prepararParadasParaGuardar,
} from "@/lib/rutas/paradas";
import {
  avisosHoraNoPosterior,
  avisosTiempoAprox,
  juntarAvisosParadas,
} from "@/lib/rutas/tiempos-paradas";
import { ConectarBancoAlPublicar } from "@/components/stripe/ConectarBancoAlPublicar";
import {
  errorSiPrecioBultoFueraDeRango,
  indiceTamano,
  netoMaximoDesdePublicado,
  netoMinimoDesdePublicado,
  rangoPrecioVisibleBulto,
  sugerirNetoRecomendado,
  sugerirNetoTamanoInferior,
  tamanoBultoFijo,
  tamanosPermitidosParaVehiculo,
} from "@/lib/precio-bulto-limites";

type RutaFieldKey =
  | "origen"
  | "destino"
  | "fecha_salida"
  | "hora_salida"
  | "tipo_oferta"
  | "espacio_tamano"
  | "plazas_acompanante"
  | "precio_neto"
  | "precio_neto_plaza"
  | "precio_neto_sobre"
  | "acepta_mascotas";

const MASCOTAS_OPCIONES: {
  value: "no" | "si";
  label: string;
}[] = [
  { value: "no", label: "No" },
  {
    value: "si",
    label: "Sí, acompañadas y según la normativa de la DGT",
  },
];

const TIPOS_BOTON: { value: TipoOfertaRuta; label: string }[] = [
  { value: "solo_bulto", label: "Solo para bulto" },
  { value: "solo_pasajeros", label: "Solo para pasajeros" },
  { value: "bulto_y_pasajeros", label: "Para bulto y pasajeros" },
];

function botonClase(activo: boolean): string {
  return [
    "min-h-11 flex-1 rounded-xl border px-2 py-2 text-sm font-semibold leading-snug transition-colors",
    activo
      ? "border-emerald-600 bg-emerald-50 text-emerald-800"
      : "border-zinc-200 bg-white text-zinc-700 hover:border-zinc-300",
  ].join(" ");
}

export function NuevaRutaForm({
  mostrarAvisoIdentidad = false,
  identidadInicial = { phone: "", documento_identidad: "" },
  mostrarAvisoVehiculo = false,
  desdeVehiculo = false,
  bancoListo = false,
  bancoAccountId = null,
  tipoVehiculo = null,
  repetirInicial = null,
}: {
  mostrarAvisoIdentidad?: boolean;
  identidadInicial?: { phone: string; documento_identidad: string };
  mostrarAvisoVehiculo?: boolean;
  desdeVehiculo?: boolean;
  bancoListo?: boolean;
  bancoAccountId?: string | null;
  tipoVehiculo?: string | null;
  /** Viaje anterior copiado entero salvo la fecha. */
  repetirInicial?: NuevaRutaDraft | null;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const volviendoDelVehiculo =
    desdeVehiculo ||
    searchParams.get("desde") === "vehiculo" ||
    (typeof window !== "undefined" &&
      sessionStorage.getItem("transporte-social-desde-vehiculo") === "1");
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<
    Partial<Record<RutaFieldKey, string>>
  >({});
  const [loading, setLoading] = useState(false);
  const [ready, setReady] = useState(false);
  const [form, setForm] = useState<NuevaRutaDraft>(EMPTY_NUEVA_RUTA_DRAFT);
  const [esRepeticion, setEsRepeticion] = useState(false);
  const uidRef = useRef("");
  const formRef = useRef<HTMLFormElement>(null);
  const enviando = useRef(false);
  const verAvisoPublicar = useRef(false);
  /** Tras volver del banco: bajar a Mascotas y no dejar que otro scroll suba. */
  const vueltaBancoScroll = useRef(false);
  const [faltaIdentidad, setFaltaIdentidad] = useState(mostrarAvisoIdentidad);
  const {
    form: identidad,
    setForm: setIdentidad,
    clear: clearIdentidad,
  } = useFormDraft(DRAFT_KEYS.editarIdentidad, {
    telefono: identidadInicial.phone ?? "",
    documento: identidadInicial.documento_identidad ?? "",
  });
  const { telefono, documento } = identidad;
  const [errorTelefono, setErrorTelefono] = useState<string | null>(null);
  const [errorDocumento, setErrorDocumento] = useState<string | null>(null);
  const [errorIdentidad, setErrorIdentidad] = useState<string | null>(null);
  const [declaracionAceptada, setDeclaracionAceptada] = useState(false);
  /** Tamaños inferiores al principal → neto en euros (string). */
  const [extrasBulto, setExtrasBulto] = useState<Record<string, string>>({});
  /** Avisos suaves: índices de parada cuya hora el usuario confirma. */
  const [horasParadaConfirmadas, setHorasParadaConfirmadas] = useState<
    Record<number, boolean>
  >({});

  useEffect(() => {
    setFaltaIdentidad(mostrarAvisoIdentidad);
  }, [mostrarAvisoIdentidad]);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      let uid = await sincronizarCuentaBorradores();
      if (cancelled) return;
      // Tras Stripe a veces la sesión llega un poco más tarde.
      if (!uid) {
        await new Promise((r) => window.setTimeout(r, 400));
        if (cancelled) return;
        uid = await sincronizarCuentaBorradores();
      }
      if (cancelled) return;
      uidRef.current = uid;
      if (repetirInicial) {
        setForm(repetirInicial);
        setEsRepeticion(true);
        // Sin ?repetir en la dirección: al recargar se sigue con el borrador.
        const url = new URL(window.location.href);
        url.searchParams.delete("repetir");
        window.history.replaceState(null, "", url.toString());
        setReady(true);
        return;
      }
      const draft = loadOwnedDraft<Record<string, unknown>>(
        DRAFT_KEYS.nuevaRuta,
        uid
      );
      // Sin uid y sin borrador legible: no marcar ready aún con vacío
      // (evitar guardar un formulario vacío encima del borrador bueno).
      if (!draft && !uid) {
        await new Promise((r) => window.setTimeout(r, 600));
        if (cancelled) return;
        uid = await sincronizarCuentaBorradores();
        uidRef.current = uid;
        const otra = loadOwnedDraft<Record<string, unknown>>(
          DRAFT_KEYS.nuevaRuta,
          uid
        );
        setForm(
          otra ? normalizeNuevaRutaDraft(otra) : EMPTY_NUEVA_RUTA_DRAFT
        );
        setReady(true);
        return;
      }
      const loaded = draft
        ? normalizeNuevaRutaDraft(draft)
        : EMPTY_NUEVA_RUTA_DRAFT;
      setForm(loaded);
      setReady(true);
    })();
    return () => {
      cancelled = true;
    };
  }, [repetirInicial]);

  useEffect(() => {
    if (!ready) return;
    // No pisar un borrador bueno con el formulario vacío si aún no hay cuenta.
    if (!uidRef.current && !form.origen && !form.destino) return;
    saveOwnedDraft(DRAFT_KEYS.nuevaRuta, form, uidRef.current);
  }, [ready, form]);

  // Antes de ir a Stripe: forzar guardado del borrador.
  useEffect(() => {
    const guardar = () => {
      if (!ready) return;
      saveOwnedDraft(DRAFT_KEYS.nuevaRuta, form, uidRef.current);
    };
    window.addEventListener("transporte-social-guardar-borrador", guardar);
    return () => {
      window.removeEventListener("transporte-social-guardar-borrador", guardar);
    };
  }, [ready, form]);

  const avance = [
    form.origen,
    form.destino,
    form.fecha_salida,
    form.hora_salida,
    form.tipo_oferta,
    form.espacio_tamano,
    form.plazas_acompanante,
    form.acepta_mascotas,
  ].join("\n");

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (new URLSearchParams(window.location.search).get("vuelta_banco") === "1") {
      vueltaBancoScroll.current = true;
      try {
        sessionStorage.setItem("transporte-social-quedar-banco", "1");
      } catch {
        // sessionStorage no disponible
      }
    }
  }, []);

  // Al volver del banco: bajar a Mascotas una sola vez (no en cada campo).
  useEffect(() => {
    if (!ready || !vueltaBancoScroll.current) return;
    const ir = () => {
      const mascotas = document.getElementById("acepta-mascotas");
      if (mascotas) {
        scrollAlCampo(mascotas);
        return;
      }
      const banco = document.getElementById("conectar-banco");
      if (banco) scrollAlCampo(banco);
    };
    ir();
    const t1 = window.setTimeout(ir, 120);
    const t2 = window.setTimeout(ir, 500);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [ready]);

  // Si eliges Mascotas tras el banco, ya no pelear con el scroll de la vuelta.
  useEffect(() => {
    if (!form.acepta_mascotas) return;
    if (!vueltaBancoScroll.current) return;
    vueltaBancoScroll.current = false;
    try {
      sessionStorage.removeItem("transporte-social-quedar-banco");
    } catch {
      // sessionStorage no disponible
    }
  }, [form.acepta_mascotas]);

  useEffect(() => {
    if (!ready) return;
    // Tras el banco no saltar al siguiente vacío: eso subía a Salida al pulsar Mascotas.
    if (vueltaBancoScroll.current) return;
    try {
      if (sessionStorage.getItem("transporte-social-quedar-banco") === "1") {
        return;
      }
    } catch {
      // sessionStorage no disponible
    }
    scrollAlSiguienteVacio(formRef.current);
  }, [ready, avance]);

  const llevaBulto = tipoOfertaLlevaBulto(form.tipo_oferta);
  const llevaPasajeros = tipoOfertaLlevaPasajeros(form.tipo_oferta);
  const netoSobre = Number.parseInt(form.precio_neto_sobre, 10) || 0;
  const publicadoSobre = netoSobre > 0 ? calcPrecioConComision(netoSobre) : 0;

  const neto = parseFloat(form.precio_neto) || 0;
  const publicado = neto > 0 ? calcPrecioConComision(neto) : 0;
  const plazas = Number(form.plazas_acompanante);
  const plazasOfrecidas =
    llevaPasajeros && plazasOfrecidasValidas(tipoVehiculo, plazas) ? plazas : 0;
  const netoPlaza = parseFloat(form.precio_neto_plaza) || 0;
  const publicadoPlaza =
    netoPlaza > 0 ? calcPrecioConComision(netoPlaza) : 0;
  const minimoCarretera = usePrecioMinimoCarretera(form.origen, form.destino);
  const minimoVisible = minimoCarretera.precioMinimo;
  const avisoTiempos = useAvisoTiemposParadas({
    origen: form.origen,
    destino: form.destino,
    fechaSalida: form.fecha_salida,
    horaSalida: form.hora_salida,
    paradas: form.paradas,
  });
  const avisosParada = useMemo(
    () =>
      juntarAvisosParadas(
        avisosHoraNoPosterior({
          origen: form.origen,
          horaSalida: form.hora_salida,
          paradas: form.paradas,
        }),
        avisoTiempos.ok
          ? avisoTiempos.avisos
          : avisosTiempoAprox({
              origen: form.origen,
              horaSalida: form.hora_salida,
              paradas: form.paradas,
            })
      ),
    [
      form.origen,
      form.hora_salida,
      form.paradas,
      avisoTiempos.ok,
      avisoTiempos.avisos,
    ]
  );
  const avisoPorParada = new Map(
    avisosParada.map((a) => [a.paradaIndex, a])
  );
  const avisoDuro = avisosParada.find((a) => a.nivel === "duro");
  const suavesSinConfirmar = avisosParada.filter(
    (a) => a.nivel === "suave" && !horasParadaConfirmadas[a.paradaIndex]
  );
  const avisosSuavesKey = avisosParada
    .filter((a) => a.nivel === "suave")
    .map((a) => a.paradaIndex)
    .join(",");

  // Si desaparece un aviso suave, se limpia solo esa marca (las demás se mantienen).
  useEffect(() => {
    const indicesSuaves = new Set(
      avisosSuavesKey ? avisosSuavesKey.split(",").map(Number) : []
    );
    setHorasParadaConfirmadas((prev) => {
      const next: Record<number, boolean> = {};
      for (const idx of indicesSuaves) {
        if (prev[idx]) next[idx] = true;
      }
      return next;
    });
  }, [avisosSuavesKey]);

  useEffect(() => {
    setHorasParadaConfirmadas({});
  }, [form.hora_salida, form.fecha_salida]);

  // Si corriges paradas/horas, quita el aviso rojo del intento anterior
  // sin tener que pulsar otra vez «Publicar».
  useEffect(() => {
    if (!error) return;
    if (
      error.includes("Datos del vehículo") ||
      error.includes("Espera un momento")
    ) {
      return;
    }

    const origenMuni = resolverMunicipio(form.origen);
    const destinoMuni = resolverMunicipio(form.destino, {
      incluirFrontera: true,
    });
    if (!origenMuni || !destinoMuni) return;
    if (!form.fecha_salida || !form.hora_salida) return;
    if (avisoTiempos.cargando) return;

    if (avisoDuro) {
      if (error !== avisoDuro.aviso) setError(avisoDuro.aviso);
      return;
    }

    const paradasOk = prepararParadasParaGuardar(form.paradas, {
      origen: etiquetaMunicipio(origenMuni),
      destino: etiquetaMunicipio(destinoMuni),
      fechaSalida: form.fecha_salida,
      horaSalida: form.hora_salida,
    });
    if (!paradasOk.ok) {
      if (error !== paradasOk.error) setError(paradasOk.error);
      return;
    }

    if (suavesSinConfirmar.length > 0) {
      const msg =
        "Revisa la hora de la parada o marca debajo que es correcta.";
      if (error !== msg) setError(msg);
      return;
    }

    if (
      /parada/i.test(error) ||
      /hora/i.test(error) ||
      error.includes("kilómetros")
    ) {
      setError("");
    }
  }, [
    error,
    form.paradas,
    form.origen,
    form.destino,
    form.fecha_salida,
    form.hora_salida,
    avisoTiempos.cargando,
    avisoDuro,
    suavesSinConfirmar.length,
  ]);

  const plazasMax = plazasMaximasVehiculo(tipoVehiculo);
  const tiposOferta = TIPOS_BOTON.filter((opcion) =>
    plazasMax !== 0 ? true : opcion.value === "solo_bulto"
  );
  const tamanosOk = tamanosPermitidosParaVehiculo(tipoVehiculo);
  const espacioFijo = tamanoBultoFijo(tipoVehiculo);
  const opcionesEspacio = ESPACIO_SELECT_OPTIONS.filter((o) =>
    tamanosOk.includes(o.value)
  );

  useEffect(() => {
    if (espacioFijo) {
      if (form.espacio_tamano !== espacioFijo) {
        updateField("espacio_tamano", espacioFijo);
      }
      return;
    }
    if (
      form.espacio_tamano &&
      !tamanosOk.includes(
        form.espacio_tamano as (typeof tamanosOk)[number]
      )
    ) {
      updateField("espacio_tamano", "");
    }
    if (
      plazasMaximasVehiculo(tipoVehiculo) === 0 &&
      form.tipo_oferta !== "solo_bulto"
    ) {
      updateField("tipo_oferta", "solo_bulto");
    }
    // Solo al cambiar el vehículo / tamaños permitidos.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tipoVehiculo]);

  function avisoPrecioBultoRango(publicadoPrecio: number): string | null {
    if (
      !form.espacio_tamano ||
      minimoCarretera.km == null ||
      minimoCarretera.km <= 0 ||
      publicadoPrecio <= 0
    ) {
      return null;
    }
    return errorSiPrecioBultoFueraDeRango({
      tamano: form.espacio_tamano,
      km: minimoCarretera.km,
      precioVisible: publicadoPrecio,
      tipoVehiculo,
    });
  }

  function avisoPrecioBajo(publicadoPrecio: number): string | null {
    if (
      minimoVisible == null ||
      minimoCarretera.km == null ||
      publicadoPrecio <= 0 ||
      !precioVisiblePorDebajo(publicadoPrecio, minimoVisible)
    ) {
      return null;
    }
    return mensajePrecioMinimo(minimoVisible, minimoCarretera.km);
  }

  function applyTipoOferta(
    current: NuevaRutaDraft,
    tipo: TipoOfertaRuta
  ): NuevaRutaDraft {
    const next = { ...current, tipo_oferta: tipo };
    if (tipo === "solo_bulto") {
      next.plazas_acompanante = "0";
      next.plazas_marcadas = true;
    } else if (
      next.plazas_acompanante === "0" ||
      next.plazas_acompanante === ""
    ) {
      next.plazas_acompanante = "";
      next.plazas_marcadas = false;
    }
    return next;
  }

  function updateField<K extends keyof NuevaRutaDraft>(
    field: K,
    value: NuevaRutaDraft[K]
  ) {
    const nextForm =
      field === "tipo_oferta" && value
        ? applyTipoOferta(form, value as TipoOfertaRuta)
        : field === "plazas_acompanante"
          ? { ...form, [field]: value, plazas_marcadas: true }
          : { ...form, [field]: value };
    setForm(nextForm);
    if (field === "tipo_oferta") {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next.tipo_oferta;
        if (!tipoOfertaLlevaBulto(nextForm.tipo_oferta)) {
          delete next.espacio_tamano;
          delete next.precio_neto;
        }
        if (!tipoOfertaLlevaPasajeros(nextForm.tipo_oferta)) {
          delete next.plazas_acompanante;
          delete next.precio_neto_plaza;
        }
        return next;
      });
    } else if (field === "plazas_acompanante") {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next.plazas_acompanante;
        if (value === "0") {
          delete next.precio_neto_plaza;
        }
        return next;
      });
    } else if (field in fieldErrors) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[field as RutaFieldKey];
        return next;
      });
    }
    if (Object.keys(validateForm(nextForm)).length === 0) {
      setError((prev) =>
        prev === "Completa los campos marcados en rojo." ? "" : prev
      );
    }
  }

  function validateForm(
    draft: NuevaRutaDraft = form
  ): Partial<Record<RutaFieldKey, string>> {
    const errors: Partial<Record<RutaFieldKey, string>> = {};
    if (!draft.origen.trim()) {
      errors.origen = "Indica la salida.";
    } else if (!resolverMunicipio(draft.origen)) {
      errors.origen = "Selecciona un municipio válido en salida.";
    }
    if (!draft.destino.trim()) {
      errors.destino = "Indica el destino.";
    } else if (!resolverMunicipio(draft.destino, { incluirFrontera: true })) {
      errors.destino = "Selecciona un municipio válido en destino.";
    }
    if (!draft.fecha_salida) {
      errors.fecha_salida = "Indica la fecha de salida.";
    } else if (!/^\d{4}-\d{2}-\d{2}$/.test(draft.fecha_salida)) {
      errors.fecha_salida = "Indica también el día.";
    }
    if (!draft.hora_salida) {
      errors.hora_salida = "Indica la hora de salida.";
    } else if (!/^\d{2}:\d{2}$/.test(draft.hora_salida)) {
      errors.hora_salida = "Hora no válida.";
    }
    if (!draft.tipo_oferta && !draft.lleva_sobre) {
      errors.tipo_oferta = "Marca si ofreces bulto, pasajeros o las dos cosas.";
    }
    if (draft.lleva_sobre && precioEntero(draft.precio_neto_sobre) == null) {
      errors.precio_neto_sobre =
        "Indica el precio del sobre o cajita muy pequeña.";
    }

    const conBulto = tipoOfertaLlevaBulto(draft.tipo_oferta);
    const conPasajeros = tipoOfertaLlevaPasajeros(draft.tipo_oferta);

    if (conBulto) {
      if (!draft.espacio_tamano && !tamanoBultoFijo(tipoVehiculo)) {
        errors.espacio_tamano = "Selecciona el espacio del que dispones.";
      }
      const precioNeto = precioEntero(draft.precio_neto);
      if (precioNeto == null) {
        errors.precio_neto = "Indica el precio del bulto en euros enteros.";
      }
    }

    if (conPasajeros) {
      const plazasDraft = Number(draft.plazas_acompanante);
      if (!plazasOfrecidasValidas(tipoVehiculo, plazasDraft)) {
        errors.plazas_acompanante =
          plazasMaximasVehiculo(tipoVehiculo) === 1
            ? "En moto solo puedes ofrecer 1 plaza."
            : "Marca cuántas plazas ofreces.";
      }
      const precioPlaza = precioEntero(draft.precio_neto_plaza);
      if (plazasOfrecidasValidas(tipoVehiculo, plazasDraft) && precioPlaza == null) {
        errors.precio_neto_plaza =
          "Indica el precio por acompañante en euros enteros.";
      }
    }

    if (draft.acepta_mascotas !== "si" && draft.acepta_mascotas !== "no") {
      errors.acepta_mascotas = "Indica si aceptas mascotas en este viaje.";
    }

    for (const parada of draft.paradas) {
      if (!parada.municipio.trim() && !parada.hora.trim()) continue;
      if (parada.municipio.trim() && !resolverMunicipio(parada.municipio, { incluirFrontera: true })) {
        errors.destino = errors.destino ?? "Revisa las paradas intermedias.";
        break;
      }
    }
    return errors;
  }

  function updateParada(
    index: number,
    field: "municipio" | "hora",
    value: string
  ) {
    const paradas = form.paradas.map((p, i) =>
      i === index ? { ...p, [field]: value } : p
    );
    setForm({ ...form, paradas });
    setFieldErrors((prev) => {
      if (!prev.destino?.includes("paradas")) return prev;
      const next = { ...prev };
      delete next.destino;
      return next;
    });
  }

  function anadirParada() {
    if (form.paradas.length >= MAX_PARADAS_INTERMEDIAS) return;
    setForm({
      ...form,
      paradas: [...form.paradas, { municipio: "", hora: "" }],
    });
  }

  function quitarParada(index: number) {
    setForm({
      ...form,
      paradas: form.paradas.filter((_, i) => i !== index),
    });
  }

  const botonArriba =
    ready && volviendoDelVehiculo && !mostrarAvisoVehiculo && !faltaIdentidad;

  useEffect(() => {
    if (!botonArriba) return;
    if (vueltaBancoScroll.current) return;
    try {
      if (sessionStorage.getItem("transporte-social-quedar-banco") === "1") {
        return;
      }
    } catch {
      // sessionStorage no disponible
    }
    window.scrollTo({ top: 0, behavior: "auto" });
  }, [botonArriba]);

  useEffect(() => {
    if (!verAvisoPublicar.current || !error) return;
    verAvisoPublicar.current = false;
    const aviso = formRef.current?.querySelector("[data-aviso-publicar]");
    if (aviso instanceof HTMLElement) scrollAlCampo(aviso);
  }, [error, fieldErrors]);

  function soltarEnvio() {
    enviando.current = false;
    setLoading(false);
    verAvisoPublicar.current = true;
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (enviando.current) return;
    enviando.current = true;
    setLoading(true);
    setError("");

    if (mostrarAvisoVehiculo) {
      setError('Pulsa abajo en: "Datos del vehículo" y complétalos antes de continuar');
      soltarEnvio();
      return;
    }

    if (!declaracionAceptada) {
      setError(MENSAJE_DECLARACION_CONDUCTOR);
      soltarEnvio();
      return;
    }

    const validationErrors = validateForm();
    const bajoBulto = llevaBulto
      ? avisoPrecioBajo(publicado) ?? avisoPrecioBultoRango(publicado)
      : null;
    const bajoPlaza = llevaPasajeros ? avisoPrecioBajo(publicadoPlaza) : null;
    const bajoSobre = form.lleva_sobre ? avisoPrecioBajo(publicadoSobre) : null;
    if (bajoBulto) validationErrors.precio_neto = bajoBulto;
    if (bajoPlaza) validationErrors.precio_neto_plaza = bajoPlaza;
    if (bajoSobre) validationErrors.precio_neto_sobre = bajoSobre;
    if (llevaBulto && minimoCarretera.km != null && minimoCarretera.km > 0) {
      for (const [tam, n] of Object.entries(extrasBulto)) {
        const netoE = Number.parseInt(n, 10) || 0;
        if (netoE <= 0) continue;
        const pubE = calcPrecioConComision(netoE);
        const avisoE =
          avisoPrecioBajo(pubE) ??
          errorSiPrecioBultoFueraDeRango({
            tamano: tam,
            km: minimoCarretera.km,
            precioVisible: pubE,
            tipoVehiculo,
          });
        if (avisoE) {
          setError(`${tam}: ${avisoE}`);
          soltarEnvio();
          return;
        }
      }
    }
    if (minimoCarretera.cargando || avisoTiempos.cargando) {
      setError(
        avisoTiempos.cargando
          ? "Espera un momento: se están revisando las horas de las paradas."
          : "Espera un momento: se están calculando los kilómetros."
      );
      soltarEnvio();
      return;
    }
    if (avisoDuro) {
      setError(avisoDuro.aviso);
      soltarEnvio();
      return;
    }
    if (suavesSinConfirmar.length > 0) {
      setError(
        "Revisa la hora de la parada o marca debajo que es correcta."
      );
      soltarEnvio();
      return;
    }
    if (minimoCarretera.error) {
      setError(minimoCarretera.error);
      soltarEnvio();
      return;
    }
    if (
      (llevaBulto || llevaPasajeros) &&
      resolverMunicipio(form.origen) &&
      resolverMunicipio(form.destino, { incluirFrontera: true }) &&
      minimoVisible == null
    ) {
      setError(
        "No se han podido calcular los kilómetros por carretera. Prueba otra vez."
      );
      soltarEnvio();
      return;
    }
    if (Object.keys(validationErrors).length > 0) {
      setFieldErrors(validationErrors);
      setError("Completa los campos marcados en rojo.");
      soltarEnvio();
      return;
    }
    setFieldErrors({});

    const fechaLlegadaPrevista = combineDateAndTime(
      form.fecha_salida,
      form.hora_salida
    );
    if (!fechaLlegadaPrevista) {
      const erroresFecha: Partial<Record<RutaFieldKey, string>> = {};
      if (!/^\d{4}-\d{2}-\d{2}$/.test(form.fecha_salida)) {
        erroresFecha.fecha_salida = "Indica también el día.";
      }
      if (!/^\d{2}:\d{2}$/.test(form.hora_salida)) {
        erroresFecha.hora_salida = "Hora no válida.";
      }
      if (Object.keys(erroresFecha).length === 0) {
        erroresFecha.fecha_salida = "Fecha no válida.";
        erroresFecha.hora_salida = "Hora no válida.";
      }
      setFieldErrors(erroresFecha);
      setError("Completa los campos marcados en rojo.");
      soltarEnvio();
      return;
    }

    const origenMuni = resolverMunicipio(form.origen);
    const destinoMuni = resolverMunicipio(form.destino, {
      incluirFrontera: true,
    });
    if (origenMuni && destinoMuni) {
      const paradasOk = prepararParadasParaGuardar(form.paradas, {
        origen: etiquetaMunicipio(origenMuni),
        destino: etiquetaMunicipio(destinoMuni),
        fechaSalida: form.fecha_salida,
        horaSalida: form.hora_salida,
      });
      if (!paradasOk.ok) {
        setError(paradasOk.error);
        soltarEnvio();
        return;
      }
    }

    const formData = new FormData();
    formData.set("origen", form.origen);
    formData.set("destino", form.destino);
    formData.set("fecha_salida", form.fecha_salida);
    formData.set("hora_salida", form.hora_salida);
    formData.set("fecha_llegada_prevista", fechaLlegadaPrevista);
    formData.set(
      "paradas",
      JSON.stringify(
        form.paradas.filter((p) => p.municipio.trim() || p.hora.trim())
      )
    );
    formData.set("tipo_oferta", form.tipo_oferta);
    formData.set(
      "espacio_tamano",
      tamanoBultoFijo(tipoVehiculo) ?? form.espacio_tamano
    );
    formData.set("plazas_acompanante", form.plazas_acompanante);
    formData.set("precio_neto_plaza", form.precio_neto_plaza);
    formData.set("precio_neto", form.precio_neto);
    if (form.lleva_sobre) {
      formData.set("lleva_sobre", "1");
      formData.set("precio_neto_sobre", form.precio_neto_sobre);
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
            tamanoMayor: form.espacio_tamano,
            tamanoInferior: tamano,
          }) ?? 1;
        const rango =
          minimoCarretera.km != null && minimoCarretera.km > 0
            ? rangoPrecioVisibleBulto({
                tamano,
                km: minimoCarretera.km,
                tipoVehiculo,
              })
            : null;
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
    formData.set("acepta_mascotas", form.acepta_mascotas);
    formData.set("declaracion_conductor", "1");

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
        soltarEnvio();
        return;
      }
    }

    let result: Awaited<ReturnType<typeof crearRuta>>;
    try {
      result = await crearRuta(formData);
    } catch {
      setError("No se pudo publicar la ruta.");
      soltarEnvio();
      return;
    }

    if ("error" in result) {
      setError(result.error ?? "No se pudo publicar la ruta.");
      soltarEnvio();
      return;
    }

    clearDraft(DRAFT_KEYS.nuevaRuta);
    clearIdentidad();
    sessionStorage.removeItem("transporte-social-desde-vehiculo");
    router.push(`/rutas/${result.id}`);
    router.refresh();
  }

  const mostrarError =
    Boolean(error) &&
    (error !== "Completa los campos marcados en rojo." ||
      Object.keys(fieldErrors).length > 0);

  const avisoMinimoKm =
    minimoCarretera.cargando ? (
      <p className="text-sm text-zinc-600">
        Calculando los kilómetros por carretera…
      </p>
    ) : minimoCarretera.error ? (
      <p className="text-sm text-red-700">{minimoCarretera.error}</p>
    ) : null;

  const botonPublicar = (
    <div className="space-y-2">
      <DeclaracionConductor
        aceptada={declaracionAceptada}
        onChange={setDeclaracionAceptada}
      />
      <p className="text-sm text-zinc-600">
        Si este viaje va a ser habitual, podrás volver a publicarlo en dos
        clics desde «Mi cuenta».
      </p>
      <Button
        type="submit"
        fullWidth
        disabled={loading || mostrarAvisoVehiculo}
        className="ts-btn-publicar-ruta"
      >
        {loading ? "Publicando…" : "Publicar ruta"}
      </Button>
      <Button
        type="button"
        variant="ghost"
        fullWidth
        disabled={loading}
        className="ts-btn-cerrar-sesion"
        onClick={() => {
          void cerrarSesionCliente();
        }}
      >
        Cerrar sesión
      </Button>
    </div>
  );

  return (
    <form ref={formRef} onSubmit={handleSubmit} noValidate className="space-y-4">
      <h1 className="text-2xl font-bold text-zinc-900">
        Conductor, publica tu ruta
      </h1>
      {esRepeticion && (
        <p className="rounded-xl bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
          Hemos copiado tu viaje anterior. Elige la nueva fecha y, si quieres,
          cambia lo que haga falta.
        </p>
      )}
      {botonArriba && (
        <div className="space-y-3">
          {botonPublicar}
          {mostrarError && (
            <p
              data-aviso-publicar=""
              className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700"
            >
              {error}
            </p>
          )}
        </div>
      )}
      <Card className="space-y-4">
      <MunicipioAutocomplete
        name="origen"
        label="Salida"
        required
        value={form.origen}
        error={fieldErrors.origen}
        hint="Elige un municipio de la lista. El punto exacto se concreta después."
        hintClassName="hidden md:block text-xs text-zinc-500"
        onChange={(value) => updateField("origen", value)}
      />
      <MunicipioAutocomplete
        name="destino"
        label="Destino"
        required
        value={form.destino}
        error={fieldErrors.destino}
        hint="Elige un municipio de la lista. El punto exacto se concreta después."
        hintClassName="hidden md:block text-xs text-zinc-500"
        onChange={(value) => updateField("destino", value)}
        incluirFrontera
      />

      <DatePickerInput
        name="fecha_salida"
        label="Fecha de salida"
        required
        value={form.fecha_salida}
        error={fieldErrors.fecha_salida}
        onChange={(value) => updateField("fecha_salida", value)}
      />
      <TimePickerInput
        label="Hora de salida"
        name="hora_salida"
        required
        value={form.hora_salida}
        error={fieldErrors.hora_salida}
        onChange={(value) => updateField("hora_salida", value)}
      />

      <div className="space-y-3 rounded-xl border border-zinc-200 bg-zinc-50/80 p-4">
        <div className="space-y-1">
          <p className="text-xs font-semibold uppercase tracking-wide text-zinc-800">
            Paradas intermedias (opcional)
          </p>
          <p className="text-sm text-zinc-600">
            Si pasas por pueblos o ciudades de camino, añádelos. El precio es el
            del viaje completo; quien reserve solo un tramo puede pedirte una
            rebaja. El punto exacto de recogida se concreta en el chat.
          </p>
        </div>
        {form.paradas.map((parada, index) => (
          <div
            key={`parada-${index}`}
            className="space-y-2 rounded-xl border border-zinc-200 bg-white p-3"
          >
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm font-medium text-zinc-800">
                Parada {index + 1}
              </p>
              <button
                type="button"
                onClick={() => quitarParada(index)}
                className="text-sm font-semibold text-red-700 hover:text-red-800"
              >
                Quitar
              </button>
            </div>
            <MunicipioAutocomplete
              name={`parada_municipio_${index}`}
              label="Municipio"
              value={parada.municipio}
              onChange={(value) => updateParada(index, "municipio", value)}
              incluirFrontera
            />
            <TimePickerInput
              label="Hora aproximada de paso"
              name={`parada_hora_${index}`}
              value={parada.hora}
              error={
                avisoPorParada.get(index)?.nivel === "duro"
                  ? avisoPorParada.get(index)?.aviso
                  : undefined
              }
              onChange={(value) => {
                setHorasParadaConfirmadas((prev) => {
                  if (!prev[index]) return prev;
                  const next = { ...prev };
                  delete next[index];
                  return next;
                });
                updateParada(index, "hora", value);
              }}
            />
            {avisoPorParada.get(index)?.nivel === "suave" ? (
              <div className="space-y-2 rounded-xl border border-amber-200 bg-amber-50/80 p-3">
                <p className="text-sm text-amber-950">
                  {avisoPorParada.get(index)?.aviso}
                </p>
                <label className="flex cursor-pointer items-start gap-2 text-sm text-zinc-800">
                  <input
                    type="checkbox"
                    className="mt-1 h-4 w-4 rounded border-zinc-300"
                    checked={Boolean(horasParadaConfirmadas[index])}
                    onChange={(e) =>
                      setHorasParadaConfirmadas((prev) => ({
                        ...prev,
                        [index]: e.target.checked,
                      }))
                    }
                  />
                  <span>La hora es correcta; no me he equivocado.</span>
                </label>
              </div>
            ) : null}
          </div>
        ))}
        {form.paradas.length < MAX_PARADAS_INTERMEDIAS ? (
          <Button type="button" variant="secondary" onClick={anadirParada}>
            {form.paradas.length === 0 ? "Añadir parada" : "Añadir otra parada"}
          </Button>
        ) : (
          <p className="text-xs text-zinc-500">
            Máximo {MAX_PARADAS_INTERMEDIAS} paradas.
          </p>
        )}
        {avisoTiempos.cargando ? (
          <p className="text-sm text-zinc-600">
            Revisando si las horas de las paradas son posibles…
          </p>
        ) : null}
      </div>

      <div
        className="space-y-3 rounded-xl border border-zinc-200 bg-zinc-50/80 p-4"
        data-campo=""
        {...(!form.tipo_oferta && !form.lleva_sobre ? { "data-campo-vacio": "" } : {})}
        {...(fieldErrors.tipo_oferta ? { "data-campo-error": "" } : {})}
      >
        <p className="text-xs font-semibold uppercase tracking-wide text-zinc-800">
          ¿Qué ofreces en este viaje?
        </p>
        <div className="flex flex-col gap-2 sm:flex-row">
          {tiposOferta.map((opcion) => (
            <button
              key={opcion.value}
              type="button"
              onClick={() => updateField("tipo_oferta", opcion.value)}
              className={botonClase(form.tipo_oferta === opcion.value)}
            >
              {opcion.label}
            </button>
          ))}
        </div>
        {fieldErrors.tipo_oferta && (
          <p className="text-sm text-red-700">{fieldErrors.tipo_oferta}</p>
        )}
      </div>

      <CampoSobrePublicar
        marcado={Boolean(form.lleva_sobre)}
        precio={form.precio_neto_sobre ?? ""}
        onMarcado={(lleva_sobre) =>
          setForm((prev) => ({ ...prev, lleva_sobre }))
        }
        onPrecio={(precio_neto_sobre) =>
          setForm((prev) => ({ ...prev, precio_neto_sobre }))
        }
        avisoPrecio={
          fieldErrors.precio_neto_sobre ??
          (form.lleva_sobre ? avisoPrecioBajo(publicadoSobre) : null)
        }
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
            value={form.espacio_tamano}
            error={fieldErrors.espacio_tamano}
            onChange={(e) => {
              updateField("espacio_tamano", e.target.value);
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
          {avisoMinimoKm}
          {(() => {
            const tamanoPorte = espacioFijo ?? form.espacio_tamano;
            const recomendadoPorte =
              tamanoPorte &&
              minimoCarretera.km != null &&
              minimoCarretera.km > 0
                ? sugerirNetoRecomendado({
                    tamano: tamanoPorte,
                    km: minimoCarretera.km,
                    tipoVehiculo,
                  })
                : null;
            return (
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
            value={form.precio_neto}
            error={
              fieldErrors.precio_neto ??
              avisoPrecioBajo(publicado) ??
              avisoPrecioBultoRango(publicado) ??
              undefined
            }
            onChange={(e) =>
              updateField("precio_neto", textoPrecioEntero(e.target.value))
            }
          />
            );
          })()}
          {publicado > 0 &&
          !avisoPrecioBajo(publicado) &&
          !avisoPrecioBultoRango(publicado) ? (
            <p className="text-xs text-zinc-600">
              (Precio que verá quien reserve {formatEur(publicado)})
            </p>
          ) : null}
          {form.espacio_tamano &&
            neto > 0 &&
            tamanosOk.some(
              (t) => indiceTamano(t) < indiceTamano(form.espacio_tamano)
            ) && (
              <div className="space-y-2 rounded-xl border border-zinc-200 bg-zinc-50/80 p-3">
                <p className="text-sm font-semibold text-zinc-800">
                  ¿También aceptas bultos más pequeños? (opcional)
                </p>
                {tamanosOk
                  .filter(
                    (t) => indiceTamano(t) < indiceTamano(form.espacio_tamano)
                  )
                  .map((tam) => {
                    const activo = Object.prototype.hasOwnProperty.call(
                      extrasBulto,
                      tam
                    );
                    const sugeridoBruto =
                      sugerirNetoTamanoInferior({
                        netoMayor: neto,
                        tamanoMayor: form.espacio_tamano,
                        tamanoInferior: tam,
                      }) ?? 1;
                    const rangoTam =
                      minimoCarretera.km != null && minimoCarretera.km > 0
                        ? rangoPrecioVisibleBulto({
                            tamano: tam,
                            km: minimoCarretera.km,
                            tipoVehiculo,
                          })
                        : null;
                    const netoMinTam = rangoTam
                      ? netoMinimoDesdePublicado(rangoTam.minVisible)
                      : 1;
                    const netoMaxTam = rangoTam
                      ? netoMaximoDesdePublicado(rangoTam.maxVisible)
                      : null;
                    // Recomendado: proporción del porte mayor; si pega al tope, mitad del rango (no el máximo).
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
                            km: minimoCarretera.km ?? 0,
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
                                  // Vacío: se ve el placeholder «Precio recomendado X €».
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

      {llevaPasajeros && (
        <div
          className="space-y-3 rounded-xl border border-zinc-200 bg-zinc-50/80 p-4"
          data-campo=""
          {...(!form.plazas_acompanante ? { "data-campo-vacio": "" } : {})}
        >
          <p className="text-xs font-semibold uppercase tracking-wide text-zinc-800">
            {llevaBulto
              ? "Además del espacio para el bulto, ¿cuántas plazas para pasajeros ofreces?"
              : "¿Cuántas plazas para pasajeros ofreces?"}
          </p>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
            <p className="text-sm font-medium text-zinc-600">
              Marcar nº de asientos disponibles
            </p>
            {plazasOfrecidas > 0 && (
              <AsientosLibresDots ofrecidas={plazasOfrecidas} ocupadas={0} />
            )}
          </div>
          <CampoPlazasPublicar
            value={form.plazas_acompanante}
            onChange={(valor) => updateField("plazas_acompanante", valor)}
            tope={plazasMax}
            error={fieldErrors.plazas_acompanante}
            botonClase={botonClase}
          />

          {plazasOfrecidas > 0 && (
            <>
              {!llevaBulto ? avisoMinimoKm : null}
              <Input
                name="precio_neto_plaza"
                label="PRECIO POR ACOMPAÑANTE"
                type="number"
                inputMode="numeric"
                min="1"
                step="1"
                required
                placeholder={
                  minimoVisible != null
                    ? `Precio recomendado ${netoMinimoDesdePublicado(minimoVisible)} €`
                    : undefined
                }
                value={form.precio_neto_plaza}
                error={
                  fieldErrors.precio_neto_plaza ??
                  avisoPrecioBajo(publicadoPlaza) ??
                  undefined
                }
                onChange={(e) =>
                  updateField(
                    "precio_neto_plaza",
                    textoPrecioEntero(e.target.value)
                  )
                }
              />
              {publicadoPlaza > 0 && !avisoPrecioBajo(publicadoPlaza) && (
                <p className="rounded-xl bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
                  Precio visible por acompañante:{" "}
                  <strong>{formatEur(publicadoPlaza)}</strong>
                </p>
              )}
            </>
          )}
        </div>
      )}

      {(llevaBulto || llevaPasajeros || form.lleva_sobre) && (
        <ConectarBancoAlPublicar
          payoutsEnabled={bancoListo}
          accountId={bancoAccountId}
          returnPath="/rutas/nueva"
        />
      )}

      <fieldset
        id="acepta-mascotas"
        className="scroll-mt-24 space-y-3 rounded-xl border border-zinc-200 bg-zinc-50/80 p-4"
        data-campo=""
        {...(!form.acepta_mascotas ? { "data-campo-vacio": "" } : {})}
        {...(fieldErrors.acepta_mascotas ? { "data-campo-error": "" } : {})}
      >
        <legend className="text-xs font-semibold uppercase tracking-wide text-zinc-800">
          ¿Aceptas mascotas en este viaje?
        </legend>
        <div className="space-y-2">
          {MASCOTAS_OPCIONES.map((opcion) => (
            <label
              key={opcion.value}
              className={[
                "flex min-h-11 cursor-pointer items-start gap-3 rounded-xl border px-3 py-2 text-sm",
                form.acepta_mascotas === opcion.value
                  ? "border-emerald-600 bg-emerald-50 text-emerald-900"
                  : "border-zinc-200 bg-white text-zinc-800",
              ].join(" ")}
            >
              <input
                type="radio"
                name="acepta_mascotas"
                value={opcion.value}
                checked={form.acepta_mascotas === opcion.value}
                onChange={() => updateField("acepta_mascotas", opcion.value)}
                className={[
                  "mt-1 size-4",
                  form.acepta_mascotas === opcion.value
                    ? "accent-emerald-600"
                    : "accent-zinc-400",
                ].join(" ")}
              />
              <span>{opcion.label}</span>
            </label>
          ))}
        </div>
        {fieldErrors.acepta_mascotas && (
          <p className="text-sm text-red-700">{fieldErrors.acepta_mascotas}</p>
        )}
      </fieldset>

      {mostrarError && !botonArriba && (
        <p
          data-aviso-publicar=""
          className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700"
        >
          {error}
        </p>
      )}
      {faltaIdentidad && (
        <div
          className="space-y-3 rounded-xl bg-zinc-50 px-3 py-2.5"
          {...(errorTelefono || errorDocumento || errorIdentidad
            ? { "data-campo-error": "" }
            : {})}
        >
          <p className="text-base text-zinc-600">
            Por normativa legal necesitamos pedirte tu DNI/NIE y tu teléfono
          </p>
          <p className="text-sm text-zinc-600">
            Tus datos son 100% privados, nunca serán visibles. Verificamos tu
            DNI y teléf. para garantizar la seguridad y confianza de toda la
            comunidad.
          </p>
          <Input
            label="Teléfono móvil"
            name="telefono_identidad"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            placeholder="Ej.: 612 345 678"
            value={telefono}
            onChange={(e) => {
              setIdentidad((prev) => ({ ...prev, telefono: e.target.value }));
              if (errorTelefono) setErrorTelefono(null);
            }}
            error={errorTelefono ?? undefined}
          />
          <Input
            label="DNI o NIE"
            name="documento_identidad"
            type="text"
            autoComplete="off"
            placeholder="Ej.: 12345678Z"
            value={documento}
            onChange={(e) => {
              setIdentidad((prev) => ({
                ...prev,
                documento: e.target.value.toUpperCase(),
              }));
              if (errorDocumento) setErrorDocumento(null);
            }}
            error={errorDocumento ?? undefined}
          />
          {errorIdentidad ? (
            <p className="text-sm text-red-600">{errorIdentidad}</p>
          ) : null}
        </div>
      )}
      {mostrarAvisoVehiculo && (
        <div className="rounded-xl bg-zinc-50 px-3 py-2.5 text-base text-zinc-600">
          <p className="text-base text-zinc-600">
            Para publicar una ruta necesitas indicar los datos de tu vehículo
          </p>
          <p className="mt-2 text-base text-emerald-800">
            Completar también los datos de tu perfil da confianza a tu viaje.
            (Opcional)
          </p>
          <ButtonLink
            href={cuentaHrefConVolver("/rutas/nueva")}
            className="mt-2"
            onClick={() => {
              sessionStorage.setItem("transporte-social-desde-vehiculo", "1");
            }}
          >
            Datos del vehículo
          </ButtonLink>
        </div>
      )}
      {!botonArriba && <div data-scroll-fin="">{botonPublicar}</div>}
      </Card>
    </form>
  );
}
