import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { Card } from "@/components/ui/Card";
import { ButtonLink } from "@/components/ui/Button";
import { CancelarPublicacionButton } from "@/components/cuenta/CancelarPublicacionButton";
import { EquisCancelado } from "@/components/rutas/EquisCancelado";
import { CompletarPagoBoton } from "@/components/reservas/CompletarPagoBoton";
import { identidadListaParaPagar } from "@/lib/identidad-pago";
import { ReservarRutaForm } from "@/components/reservas/ReservarRutaForm";
import { AnadirCapacidadForm } from "@/components/capacidad/AnadirCapacidadForm";
import { OfertasCapacidadReserva } from "@/components/capacidad/OfertasCapacidadReserva";
import { ReservarSobreForm } from "@/components/reservas/ReservarSobreForm";
import { TEXTO_SOBRE } from "@/lib/sobre";
import { ResumenAsientosViaje } from "@/components/capacidad/ResumenAsientosViaje";
import { ScrollToHash } from "@/components/ScrollToHash";
import { createClient } from "@/lib/supabase/server";
import { puedeDescuentoPrimerViaje } from "@/lib/descuentos/aplicar-primer-viaje";
import { descuentoAplicableEur } from "@/lib/descuentos/primer-viaje";
import { RecuadroDescuentoPrimerViaje } from "@/components/reservas/RecuadroDescuentoPrimerViaje";
import { cookies } from "next/headers";
import { EDITAR_RESERVA_COOKIE } from "@/lib/form-draft";
import { EditarViajePublicado } from "@/components/rutas/EditarViajePublicado";
import {
  extractDateFromDatetime,
  formatFechaCortaEs,
  formatFechaDiaEs,
  formatHoraEs,
  formatHoraParadaEs,
  horaEnMadrid,
} from "@/lib/datetime-form";
import {
  formatEspacioDisponibleListado,
  rutaOfreceBulto,
} from "@/lib/espacio-opciones";
import { parsePreciosBulto } from "@/lib/precios-bulto";
import { eurosCampo, partirEspacioGuardado } from "@/lib/rutas/repetir-ruta";
import type { TipoOfertaRuta } from "@/lib/ruta-oferta";
import { formatEur } from "@/lib/pricing";
import { tituloTrayectoCiudad } from "@/lib/ciudad/zonas-burgos";
import { formatCiudad } from "@/lib/format-ciudad";
import { ofertaDisponible, resumenAsientosRuta } from "@/lib/capacidad/asientos";
import {
  aplicarOcupacionAOfertas,
  cargarOcupacionRuta,
  ESTADOS_RESERVA_OCUPAN,
  sincronizarOcupacionRuta,
} from "@/lib/capacidad/ocupacion";
import { filtrosToSearchQuery, hrefVolverListado, parseFiltros } from "@/lib/listado-filters";
import { hrefLoginConVuelta } from "@/lib/safe-redirect";
import { UserAvatar } from "@/components/profile/UserAvatar";
import { loadPerfilPublico } from "@/lib/profile";
import {
  datosVehiculoFichaPublicacion,
  normalizarMatricula,
} from "@/lib/vehiculo";
import { createAdminClient } from "@/lib/supabase/admin";
import { isAdminUser } from "@/lib/admin";
import { MOTIVO_CANCELACION_RUTA_LABELS } from "@/lib/admin/labels";
import { chatPermitido } from "@/lib/reservas/labels";
import { fraseQuedaLibre, fraseReservado } from "@/lib/oferta-ruta-labels";
import { conductorPuedeRecibirReservas } from "@/lib/stripe/conductor-cobro";
import { ConectarBancoAlPublicar } from "@/components/stripe/ConectarBancoAlPublicar";
import {
  iniciarOnboardingStripeConnect,
  sincronizarStripeConnectUsuario,
} from "@/actions/stripe-connect";
import { cargarParadasPorRutas } from "@/lib/rutas/cargar-paradas";
import {
  esBusquedaDeTramo,
  hayCoincidenciaBajaYSube,
  puntosRuta,
} from "@/lib/rutas/paradas";
import {
  rebajaTramoPendiente,
  TEXTO_NOTA_TRAMO_FICHA,
  TEXTO_PLAZA_TRAMO_ANADIR_CONDUCTOR,
} from "@/lib/reservas/rebaja";
import type { OfertaCapacidad, Reserva, RutaConductor } from "@/types/database";
import type { VehiculoEdicion } from "@/components/rutas/EditarViajePublicado";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return { title: `Viaje ${id.slice(0, 8)}` };
}

export default async function RutaDetallePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { id } = await params;
  const resolvedSearchParams = await searchParams;
  const ampliarRaw = resolvedSearchParams.ampliar;
  const ampliar =
    typeof ampliarRaw === "string" &&
    ["plaza", "bulto", "ambos", "1"].includes(ampliarRaw)
      ? ampliarRaw === "1"
        ? "ambos"
        : ampliarRaw
      : null;
  const filtrosListado = parseFiltros(resolvedSearchParams);
  const volverHref = hrefVolverListado("/rutas", resolvedSearchParams);
  const listadoQs = filtrosToSearchQuery(filtrosListado);
  const loginHref = hrefLoginConVuelta(
    listadoQs ? `/rutas/${id}?${listadoQs}` : `/rutas/${id}`
  );
  const connectParam = Array.isArray(resolvedSearchParams.connect)
    ? resolvedSearchParams.connect[0]
    : resolvedSearchParams.connect;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const descuentoPrimerViaje = user
    ? await puedeDescuentoPrimerViaje(user.id)
    : false;
  if (user && connectParam === "refresh") {
    // Stripe manda aquí si el enlace caducó: hay que abrir uno nuevo.
    await sincronizarStripeConnectUsuario(user.id);
    const reabrir = await iniciarOnboardingStripeConnect({
      returnPath: `/rutas/${id}`,
    });
    if (reabrir.url) {
      redirect(reabrir.url);
    }
    // Si falló, quitar ?connect=refresh para no quedar en bucle.
    redirect(`/rutas/${id}`);
  } else if (user && connectParam === "return") {
    await sincronizarStripeConnectUsuario(user.id);
    // Quitar ?connect=return y volver junto al bloque del banco.
    redirect(`/rutas/${id}?vuelta_banco=1`);
  }

  let reservaPendienteId: string | null = null;
  let reservaMiaId: string | null = null;
  let pagadoEnFicha: string | null = null;
  let faltaIdentidad = false;
  let identidadInicial = { telefono: "", documento: "" };
  let reservaMiaEsTramo = false;
  let rebajaTramoPendienteMia = false;
  let tramoMiaGuardado: { origen: string; destino: string } | null = null;
  if (user) {
    const { data: perfil } = await supabase
      .from("profiles")
      .select("phone, documento_identidad")
      .eq("id", user.id)
      .maybeSingle();
    faltaIdentidad = !identidadListaParaPagar(perfil ?? {}).ok;
    identidadInicial = {
      telefono: perfil?.phone ?? "",
      documento: perfil?.documento_identidad ?? "",
    };
    const { data: reservasMias } = await supabase
      .from("reservas")
      .select(
        "id, estado, es_tramo, tramo_origen, tramo_destino, pide_rebaja, rebaja_en, rebaja_rechazada_en, pagada_en"
      )
      .eq("ruta_conductor_id", id)
      .eq("cliente_id", user.id)
      .in("estado", ESTADOS_RESERVA_OCUPAN)
      .order("created_at", { ascending: false });
    const listaMias =
      (reservasMias as Pick<
        Reserva,
        | "id"
        | "estado"
        | "es_tramo"
        | "tramo_origen"
        | "tramo_destino"
        | "pide_rebaja"
        | "rebaja_en"
        | "rebaja_rechazada_en"
        | "pagada_en"
      >[]) ?? [];
    const reservaMia = listaMias[0] ?? null;
    reservaMiaId = reservaMia?.id ?? null;
    reservaPendienteId =
      reservaMia?.estado === "pendiente_pago" ? reservaMia.id : null;
    reservaMiaEsTramo = listaMias.some((r) => Boolean(r.es_tramo));
    rebajaTramoPendienteMia = listaMias.some((r) => rebajaTramoPendiente(r));
    const conTramoMia = listaMias.find(
      (r) => r.tramo_origen && r.tramo_destino
    );
    if (conTramoMia?.tramo_origen && conTramoMia.tramo_destino) {
      tramoMiaGuardado = {
        origen: conTramoMia.tramo_origen,
        destino: conTramoMia.tramo_destino,
      };
    }
    const pagoMio = listaMias
      .map((r) => r.pagada_en)
      .filter((p): p is string => Boolean(p))
      .sort()[0];
    if (pagoMio) pagadoEnFicha = pagoMio;
  }

  let formInicial:
    | { bulto_descripcion: string; bulto_medidas: string; plazas: string }
    | undefined;
  const editarRaw = (await cookies()).get(EDITAR_RESERVA_COOKIE)?.value;
  if (editarRaw) {
    try {
      const data = JSON.parse(editarRaw) as {
        rutaId?: string;
        bulto_descripcion?: string;
        bulto_medidas?: string;
        plazas?: string;
      };
      if (data.rutaId === id) {
        formInicial = {
          bulto_descripcion: data.bulto_descripcion ?? "",
          bulto_medidas: data.bulto_medidas ?? "",
          plazas: data.plazas ?? "",
        };
      }
    } catch {
      formInicial = undefined;
    }
  }

  let { data } = await supabase
    .from("rutas_conductores")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  // Admin: Ver detalle también en cancelados / caducados (RLS no los enseña a otros).
  let vistoComoAdmin = false;
  if (!data && user && isAdminUser(user)) {
    const admin = createAdminClient();
    if (admin) {
      const adminRes = await admin
        .from("rutas_conductores")
        .select("*")
        .eq("id", id)
        .maybeSingle();
      data = adminRes.data;
      vistoComoAdmin = Boolean(adminRes.data);
    }
  }

  if (!data) {
    if (reservaPendienteId) {
      redirect(`/reservas/${reservaPendienteId}?cancelado=1`);
    }
    notFound();
  }
  const ruta = data as RutaConductor;

  let textoMotivoCancelacion: string | null = null;
  if (ruta.estado === "cancelada") {
    if (
      ruta.motivo_cancelacion === "conductor" ||
      ruta.motivo_cancelacion === "cuenta_eliminada"
    ) {
      textoMotivoCancelacion =
        MOTIVO_CANCELACION_RUTA_LABELS[ruta.motivo_cancelacion];
    } else if (vistoComoAdmin || (user && isAdminUser(user))) {
      // Antes de pegar el SQL 100: deducir por si sigue el perfil.
      const admin = createAdminClient();
      if (admin) {
        const { data: perfilDueño } = await admin
          .from("profiles")
          .select("id")
          .eq("id", ruta.user_id)
          .maybeSingle();
        textoMotivoCancelacion = perfilDueño
          ? MOTIVO_CANCELACION_RUTA_LABELS.conductor
          : MOTIVO_CANCELACION_RUTA_LABELS.cuenta_eliminada;
      }
    }
  }
  const paradasMap = await cargarParadasPorRutas(supabase, [ruta.id]);
  const paradas = paradasMap.get(ruta.id) ?? [];
  const esTramoBusqueda =
    Boolean(filtrosListado.origen && filtrosListado.destino) &&
    esBusquedaDeTramo(
      ruta,
      paradas,
      filtrosListado.origen ?? "",
      filtrosListado.destino ?? ""
    );
  const esTramo = esTramoBusqueda || reservaMiaEsTramo;
  const puntosDeLaRuta = puntosRuta(ruta.origen, ruta.destino, paradas);
  const tramoParaFormulario =
    filtrosListado.origen && filtrosListado.destino
      ? { origen: filtrosListado.origen, destino: filtrosListado.destino }
      : tramoMiaGuardado;
  const esPropio = user?.id === ruta.user_id;
  const proponente = await loadPerfilPublico(supabase, ruta.user_id);
  const conductorAceptaReservas = await conductorPuedeRecibirReservas(
    ruta.user_id
  );
  let bancoAccountIdPropio: string | null = null;
  if (esPropio && user && !conductorAceptaReservas) {
    const { data: propioBanco } = await supabase
      .from("profiles")
      .select("stripe_connect_account_id")
      .eq("id", user.id)
      .maybeSingle();
    bancoAccountIdPropio = propioBanco?.stripe_connect_account_id ?? null;
  }
  const nombreProponente = proponente?.display_name?.trim() || "Usuario";
  const comentarioConductor = proponente?.sobre_ti?.trim() || "";
  let matriculaConductor: string | null = null;
  {
    const admin = createAdminClient();
    const lectorMatricula = admin ?? supabase;
    const { data: filaMatricula } = await lectorMatricula
      .from("profiles")
      .select("vehiculo_matricula")
      .eq("id", ruta.user_id)
      .maybeSingle();
    matriculaConductor = normalizarMatricula(
      filaMatricula?.vehiculo_matricula ?? ""
    );
  }
  const datosVehiculo = proponente
    ? datosVehiculoFichaPublicacion({
        ...proponente,
        vehiculo_matricula: matriculaConductor,
      })
    : [];

  let reservasConChat: {
    id: string;
    estado: Reserva["estado"];
    nombre: string;
  }[] = [];
  let quienesReservaron: { id: string; nombre: string; estado: string }[] = [];
  let hayBajaYSubeEnViaje = false;
  let puedeAnadirCapacidad = false;
  if (esPropio) {
    const { data: reservasRuta } = await supabase
      .from("reservas")
      .select(
        "id, tipo, estado, cliente_id, es_tramo, tramo_origen, tramo_destino, pagada_en"
      )
      .eq("ruta_conductor_id", id)
      .eq("transportista_id", user!.id)
      .order("created_at", { ascending: false });
    const listaRuta =
      (reservasRuta as Pick<
        Reserva,
        | "id"
        | "tipo"
        | "estado"
        | "cliente_id"
        | "es_tramo"
        | "tramo_origen"
        | "tramo_destino"
        | "pagada_en"
      >[]) ?? [];
    if (!pagadoEnFicha) {
      const pagoRuta = listaRuta
        .map((r) => r.pagada_en)
        .filter((p): p is string => Boolean(p))
        .sort()[0];
      if (pagoRuta) pagadoEnFicha = pagoRuta;
    }
    const idsClientes = [
      ...new Set(listaRuta.map((r) => r.cliente_id).filter(Boolean)),
    ];
    const nombresClientes: Record<string, string> = {};
    if (idsClientes.length > 0) {
      const { data: perfilesCli } = await supabase
        .from("profiles")
        .select("id, display_name")
        .in("id", idsClientes);
      for (const p of perfilesCli ?? []) {
        const n = String(p.display_name ?? "").trim();
        if (n) nombresClientes[p.id] = n;
      }
    }
    const activas = listaRuta.filter((r) =>
      [
        "pendiente_pago",
        "pendiente_aprobacion",
        "confirmada",
        "pagado_escrow",
        "en_transito",
        "entregado",
        "disputa",
      ].includes(r.estado)
    );
    // Una persona puede tener plaza+bulto: un solo nombre en la lista.
    const vistos = new Set<string>();
    for (const r of activas) {
      if (vistos.has(r.cliente_id)) continue;
      vistos.add(r.cliente_id);
      quienesReservaron.push({
        id: r.cliente_id,
        nombre: nombresClientes[r.cliente_id] || "Usuario",
        estado: r.estado,
      });
    }
    reservasConChat = listaRuta
      .filter((r) => chatPermitido(r.estado))
      .map((r) => ({
        id: r.id,
        estado: r.estado,
        nombre: nombresClientes[r.cliente_id] || "Usuario",
      }));
    hayBajaYSubeEnViaje = hayCoincidenciaBajaYSube(
      puntosDeLaRuta,
      listaRuta
    );
    puedeAnadirCapacidad =
      ruta.estado === "reservada" &&
      listaRuta.some(
        (r) =>
          r.tipo === "ruta_directa" &&
          ["confirmada", "en_transito", "entregado", "disputa", "liberado"].includes(
            r.estado
          )
      );
  }

  await sincronizarOcupacionRuta(supabase, id);

  const { data: ofertasRaw } = await supabase
    .from("ofertas_capacidad")
    .select("*")
    .eq("ruta_conductor_id", id)
    .order("created_at", { ascending: true });

  const ocupacion = await cargarOcupacionRuta(id);
  const ofertas = aplicarOcupacionAOfertas(
    (ofertasRaw as OfertaCapacidad[]) ?? [],
    ocupacion
  );
  const ofertasDisponibles = ofertas.filter(ofertaDisponible);
  const ofertaBultoLibre = ofertasDisponibles.find((o) => o.tipo === "bulto");
  const ofertaSobre = ofertas.find(
    (o) => o.tipo === "sobre" && o.estado === "disponible"
  );
  const tieneCapacidadExtra = Boolean(ofertaBultoLibre);
  const { ofrecidas: asientoOfrecidas, ocupadas: asientoOcupadas } =
    resumenAsientosRuta(ofertas);
  const tieneAsientos = asientoOfrecidas > 0;
  const ofreceBultoOriginal =
    rutaOfreceBulto(ruta.espacio_disponible) && !ocupacion.bultoOcupado;
  const ofreceBulto = ofreceBultoOriginal || Boolean(ofertaBultoLibre);
  const espacioBultoMostrar = ofreceBultoOriginal
    ? ruta.espacio_disponible
    : (ofertaBultoLibre?.espacio_tamano ?? "");
  const preciosBultoRuta = ofreceBultoOriginal
    ? parsePreciosBulto(ruta.precios_bulto)
    : [];
  const precioBultoMostrar = ofreceBultoOriginal
    ? Number(ruta.precio_publicado)
    : ofertaBultoLibre
      ? Number(ofertaBultoLibre.precio_publicado)
      : null;
  const precioBultoDesde = preciosBultoRuta.length > 1;
  const plazasAsientoLibres = ofertasDisponibles
    .filter((o) => o.tipo === "asiento")
    .some(ofertaDisponible);
  const ofertaPlazaFicha = ofertas.find((o) => o.tipo === "asiento");
  const descuentoFicha =
    ofertaPlazaFicha && (!user || descuentoPrimerViaje)
      ? descuentoAplicableEur(
          Number(ofertaPlazaFicha.precio_publicado),
          Number(ofertaPlazaFicha.precio_neto)
        )
      : 0;
  const mostrarFormulario =
    Boolean(!esPropio && user && !reservaMiaId) &&
    (ruta.estado === "activa" || ruta.estado === "reservada") &&
    (ofreceBultoOriginal || plazasAsientoLibres);
  const bultoExtraLibre = ofertasDisponibles.some((o) => o.tipo === "bulto");

  const ampliarMuestraPlaza =
    (ampliar === "plaza" || ampliar === "ambos") &&
    ofertasDisponibles.some((o) => o.tipo === "asiento");
  const ampliarMuestraBultoOferta =
    (ampliar === "bulto" || ampliar === "ambos") &&
    ofertasDisponibles.some((o) => o.tipo === "bulto");
  const ampliarMuestraBultoOriginal =
    (ampliar === "bulto" || ampliar === "ambos") && ofreceBultoOriginal;
  const ampliarTieneHueco =
    ampliarMuestraPlaza ||
    ampliarMuestraBultoOferta ||
    ampliarMuestraBultoOriginal;

  const tituloCiudad = tituloTrayectoCiudad(ruta);
  const origen = tituloCiudad ? ruta.barrio_origen || "" : formatCiudad(ruta.origen);
  const destino = tituloCiudad
    ? ruta.barrio_destino || ""
    : formatCiudad(ruta.destino);
  const volverAlListado = tituloCiudad ? "/ciudad" : volverHref;

  const dia = formatFechaDiaEs(String(ruta.fecha_salida));
  const horaSalida = formatHoraEs(String(ruta.fecha_llegada_prevista));
  const publicadoEl = formatFechaCortaEs(String(ruta.created_at));
  const horaPublicado = formatHoraEs(String(ruta.created_at));
  const pagadoEl = pagadoEnFicha ? formatFechaCortaEs(pagadoEnFicha) : null;
  const horaPagado = pagadoEnFicha ? formatHoraEs(pagadoEnFicha) : "";

  const ofreceBultoAnuncio = rutaOfreceBulto(ruta.espacio_disponible);
  const ofertaAsiento = ofertas.find((o) => o.tipo === "asiento");
  const tipoOfertaAnuncio: TipoOfertaRuta | "" =
    ofreceBultoAnuncio && asientoOfrecidas > 0
      ? "bulto_y_pasajeros"
      : ofreceBultoAnuncio
        ? "solo_bulto"
        : asientoOfrecidas > 0
          ? "solo_pasajeros"
          : ofertaSobre
            ? ""
            : "solo_bulto";
  const espacioPartido = partirEspacioGuardado(ruta.espacio_disponible);

  let edicionViaje: {
    fecha: string;
    hora: string;
    tipoOferta: TipoOfertaRuta | "";
    espacio: string;
    detalleEspacio: string;
    precioNeto: string;
    plazas: string;
    precioNetoPlaza: string;
    mascotas: "" | "si" | "no";
    vehiculo: VehiculoEdicion | null;
    llevaSobre: boolean;
    precioNetoSobre: string;
  } | null = null;

  if (esPropio && ruta.estado === "activa" && user && !ruta.en_ciudad) {
    const { count } = await supabase
      .from("reservas")
      .select("id", { count: "exact", head: true })
      .eq("ruta_conductor_id", id)
      .in("estado", [...ESTADOS_RESERVA_OCUPAN]);
    if ((count ?? 0) === 0) {
      const { data: perfilVehiculo } = await supabase
        .from("profiles")
        .select(
          "vehiculo_tipo, vehiculo_marca, vehiculo_modelo, vehiculo_anio, distintivo_ambiental, vehiculo_matricula"
        )
        .eq("id", user.id)
        .maybeSingle();
      edicionViaje = {
        fecha: extractDateFromDatetime(String(ruta.fecha_salida)),
        hora: horaEnMadrid(String(ruta.fecha_llegada_prevista)),
        tipoOferta: tipoOfertaAnuncio,
        espacio: espacioPartido.tamano,
        detalleEspacio: espacioPartido.detalle,
        precioNeto: ofreceBultoAnuncio ? eurosCampo(ruta.precio_neto) : "",
        plazas: asientoOfrecidas > 0 ? String(asientoOfrecidas) : "",
        precioNetoPlaza: eurosCampo(ofertaAsiento?.precio_neto),
        llevaSobre: Boolean(ofertaSobre),
        precioNetoSobre: ofertaSobre ? eurosCampo(ofertaSobre.precio_neto) : "",
        mascotas:
          ruta.acepta_mascotas === true
            ? "si"
            : ruta.acepta_mascotas === false
              ? "no"
              : "",
        vehiculo: perfilVehiculo
          ? {
              vehiculo_tipo: perfilVehiculo.vehiculo_tipo,
              vehiculo_marca: perfilVehiculo.vehiculo_marca,
              vehiculo_modelo: perfilVehiculo.vehiculo_modelo,
              vehiculo_anio: perfilVehiculo.vehiculo_anio,
              distintivo_ambiental: perfilVehiculo.distintivo_ambiental,
              vehiculo_matricula: perfilVehiculo.vehiculo_matricula,
            }
          : null,
      };
    }
  }

  const botonEditar = (className: string) =>
    edicionViaje ? (
      <EditarViajePublicado
        className={className}
        rutaId={ruta.id}
        origen={origen}
        destino={destino}
        fecha={edicionViaje.fecha}
        hora={edicionViaje.hora}
        tipoOferta={edicionViaje.tipoOferta}
        espacio={edicionViaje.espacio}
        detalleEspacio={edicionViaje.detalleEspacio}
        precioNeto={edicionViaje.precioNeto}
        plazas={edicionViaje.plazas}
        precioNetoPlaza={edicionViaje.precioNetoPlaza}
        mascotas={edicionViaje.mascotas}
        vehiculo={edicionViaje.vehiculo}
        llevaSobre={edicionViaje.llevaSobre}
        precioNetoSobre={edicionViaje.precioNetoSobre}
      />
    ) : null;

  const ocupacionBadge = {
    ofreceBulto:
      rutaOfreceBulto(ruta.espacio_disponible) ||
      Boolean(ofertaBultoLibre) ||
      ocupacion.bultoOcupado,
    bultoOcupado: !(ofreceBultoOriginal || Boolean(ofertaBultoLibre)),
    plazasOfrecidas: asientoOfrecidas,
    plazasOcupadas: asientoOcupadas,
  };
  const reservadoBadge = fraseReservado(ocupacionBadge);
  const quedaLibreBadge = fraseQuedaLibre(ocupacionBadge);
  const badgeLabel =
    ruta.estado === "activa"
      ? "ACTIVO"
      : ruta.estado === "reservada"
        ? reservadoBadge ?? "RESERVADO"
        : ruta.estado === "completada"
          ? "COMPLETADO"
          : ruta.estado === "caducada"
            ? "CADUCADO"
            : "CANCELADO";
  const badgeTone =
    ruta.estado === "activa"
      ? "green"
      : ruta.estado === "reservada"
        ? "amber"
        : "zinc";
  const mostrarQuedaLibre =
    ruta.estado === "reservada" && Boolean(quedaLibreBadge);

  return (
    <div className="space-y-2 md:space-y-4">
      <ScrollToHash />
      <Link
        href={volverAlListado}
        className="inline-flex min-h-9 items-center text-sm font-semibold text-emerald-700 md:min-h-11"
      >
        {tituloCiudad ? "← Volver a buscar en la ciudad" : "← Volver a buscar viajes"}
      </Link>

      <div>
        <h1 className="text-lg font-bold text-emerald-700 md:text-2xl">
          {tituloCiudad || `${origen} → ${destino}`}
        </h1>
        {tituloCiudad ? (
          <p className="mt-1 text-sm text-zinc-600">
            Viaje dentro de la población. La calle se concreta en el chat.
          </p>
        ) : null}
        <p className="mt-1 hidden text-sm text-zinc-600 md:block">{dia}</p>
      </div>

      {esPropio && reservasConChat.length > 0 && (
        <Card className="space-y-2 p-3">
          <p className="text-sm font-semibold text-zinc-800">
            {reservasConChat.length === 1
              ? "Chat de esta reserva"
              : "Chats de este viaje"}
          </p>
          {reservasConChat.map((r) => (
            <ButtonLink key={r.id} href={`/reservas/${r.id}/chat`} fullWidth>
              Chat con {r.nombre}
            </ButtonLink>
          ))}
        </Card>
      )}

      <div className="relative space-y-2 md:space-y-4">
      <Card className="space-y-2 p-3 md:space-y-4 md:p-4">
        <div className="flex items-start justify-between gap-2 md:gap-3">
          <p className="text-sm font-semibold text-zinc-800">
            Detalle del viaje
          </p>
          <div className="flex max-w-[15rem] shrink-0 flex-col items-end gap-1 md:max-w-xs">
            <span
              className={[
                "inline-flex items-center rounded-full px-2 py-0.5 text-xs font-bold md:px-3 md:py-1.5 md:text-sm",
                badgeTone === "green"
                  ? "bg-emerald-100 text-emerald-800"
                  : badgeTone === "amber"
                    ? "bg-amber-100 text-amber-800"
                    : "bg-zinc-100 text-zinc-700",
              ].join(" ")}
            >
              {badgeLabel}
            </span>
            {mostrarQuedaLibre ? (
              <span className="inline-flex items-center rounded-full bg-emerald-100 px-2 py-0.5 text-right text-xs font-bold leading-snug text-emerald-800 md:px-3 md:py-1.5 md:text-sm">
                {quedaLibreBadge}
              </span>
            ) : null}
          </div>
        </div>
        <div className="flex items-start gap-3">
          <Link href={`/perfil/${ruta.user_id}`} className="shrink-0">
            <UserAvatar
              name={nombreProponente}
              avatarUrl={proponente?.avatar_url}
              size={64}
            />
          </Link>
          <div className="min-w-0">
            <p className="text-xs uppercase tracking-wide text-zinc-500">
              Propuesto por
            </p>
            <p className="text-sm font-medium text-zinc-900 md:mt-1">
              <Link
                href={`/perfil/${ruta.user_id}`}
                className="font-semibold text-emerald-700 hover:text-emerald-800"
              >
                {nombreProponente}
              </Link>
            </p>
            {comentarioConductor ? (
              <p className="mt-1 text-sm text-zinc-700">{comentarioConductor}</p>
            ) : null}
          </div>
        </div>
        {datosVehiculo.length > 0 && (
          <div className="grid grid-cols-2 gap-x-3 gap-y-2 md:gap-4">
            {datosVehiculo.map((dato) => (
              <div key={dato.label}>
                <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
                  {dato.label}
                </p>
                <p className="mt-0.5 text-sm font-medium text-zinc-900 md:mt-1">
                  {dato.valor}
                </p>
              </div>
            ))}
          </div>
        )}
        <div className="grid grid-cols-2 gap-x-3 gap-y-1 md:gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
              Salida
            </p>
            <p className="mt-0.5 text-sm font-medium text-zinc-900 md:mt-1">
              {origen}
            </p>
            <p className="mt-1 hidden text-xs text-zinc-500 md:block">
              El punto exacto de recogida se concretará por el chat interno al
              aceptar la propuesta.
            </p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
              Destino
            </p>
            <p className="mt-0.5 text-sm font-medium text-zinc-900 md:mt-1">
              {destino}
            </p>
            <p className="mt-1 hidden text-xs text-zinc-500 md:block">
              El punto exacto de entrega se concretará por el chat interno al
              aceptar la propuesta.
            </p>
          </div>
        </div>
        {paradas.length > 0 && (
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
              Paradas intermedias
            </p>
            <ul className="mt-1 space-y-1 text-sm text-zinc-800">
              {paradas.map((p) => (
                <li key={`${p.orden}-${p.municipio}`}>
                  {formatCiudad(p.municipio)}
                  {p.hora_paso
                    ? ` · ${formatHoraParadaEs(
                        String(p.hora_paso),
                        String(ruta.fecha_salida)
                      )}`
                    : ""}
                </li>
              ))}
            </ul>
          </div>
        )}
        {esTramo && (
          <div className="space-y-1 rounded-xl bg-amber-50 px-3 py-2 text-sm text-amber-950">
            <p>Pasa por el tramo que solicitas</p>
            <p>{TEXTO_NOTA_TRAMO_FICHA}</p>
          </div>
        )}
        <p className="text-xs leading-tight text-zinc-500 md:hidden">
          El punto exacto lo concretareis por el chat interno al aceptar la
          propuesta.
        </p>
        <div className="grid grid-cols-2 gap-x-3 gap-y-1 md:gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
              Fecha de publicación
            </p>
            <p className="mt-0.5 text-sm font-medium text-zinc-900 md:mt-1">
              {publicadoEl}
              {horaPublicado ? ` · ${horaPublicado}` : ""}
            </p>
          </div>
          {pagadoEl ? (
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
                Fecha de pago
              </p>
              <p className="mt-0.5 text-sm font-medium text-zinc-900 md:mt-1">
                {pagadoEl}
                {horaPagado ? ` · ${horaPagado}` : ""}
              </p>
            </div>
          ) : (
            <div />
          )}
        </div>
        {esPropio && quienesReservaron.length > 0 ? (
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
              {quienesReservaron.length === 1
                ? "Quién reservó"
                : "Quiénes reservaron"}
            </p>
            <ul className="mt-0.5 space-y-0.5 md:mt-1">
              {quienesReservaron.map((p) => (
                <li key={p.id} className="text-sm font-medium text-zinc-900">
                  <Link
                    href={`/perfil/${p.id}`}
                    className="text-emerald-700 hover:text-emerald-800"
                  >
                    {p.nombre}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
        <div className="grid grid-cols-2 gap-x-3 gap-y-1 md:gap-4">
          <div>
            <p className="text-xs uppercase tracking-wide text-zinc-500">
              Día del viaje
            </p>
            <p className="mt-0.5 text-sm text-zinc-800 md:mt-1">{dia}</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-wide text-zinc-500">
              <span className="md:hidden">Hora</span>
              <span className="hidden md:inline">Hora de salida</span>
            </p>
            <p className="mt-0.5 text-sm text-zinc-800 md:mt-1">{horaSalida}</p>
          </div>
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
            Espacio para el bulto
          </p>
          <p className="mt-0.5 text-sm text-zinc-800 md:mt-1">
            {ofreceBulto
              ? formatEspacioDisponibleListado(espacioBultoMostrar)
              : ocupacion.bultoOcupado
                ? "El espacio para bulto de este viaje ya está reservado."
                : "Este viaje no ofrece espacio para bultos."}
          </p>
          {ofertaSobre ? (
            <div className="mt-2">
              <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
                {TEXTO_SOBRE}
              </p>
              <p className="mt-0.5 text-sm text-zinc-800">
                {formatEur(Number(ofertaSobre.precio_publicado))} · va aparte del
                bulto y no ocupa ese hueco.
              </p>
            </div>
          ) : null}
          {ofreceBulto && precioBultoMostrar != null && (
            <div className="mt-2 md:mt-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
                {precioBultoDesde
                  ? "Precio del porte (según tamaño)"
                  : "Precio por el porte del bulto"}
              </p>
              <div className="mt-0.5 flex items-baseline gap-2 md:mt-1">
                <p className="shrink-0 text-lg font-bold text-emerald-700 md:text-3xl">
                  {precioBultoDesde
                    ? `Desde ${formatEur(precioBultoMostrar)}`
                    : formatEur(precioBultoMostrar)}
                </p>
                <p className="text-xs leading-tight text-zinc-500">
                  Gastos de gestión, IVA y banco todo incluido.
                </p>
              </div>
            </div>
          )}
        </div>
        {ruta.acepta_mascotas != null && (
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
              Mascotas
            </p>
            <p className="mt-0.5 text-sm text-zinc-800 md:mt-1">
              {ruta.acepta_mascotas
                ? "Sí, acompañadas y según la normativa de la DGT"
                : "No"}
            </p>
          </div>
        )}
      </Card>

      {tieneAsientos && !mostrarFormulario && (
        <ResumenAsientosViaje
          ofrecidas={asientoOfrecidas}
          ocupadas={asientoOcupadas}
          ofertas={ofertas}
          notaPropietario={
            esPropio ? "Este viaje lo has publicado tú." : null
          }
          descuentoEur={!esPropio ? descuentoFicha : 0}
        />
      )}
      {tieneAsientos && !mostrarFormulario && !esPropio ? (
        <RecuadroDescuentoPrimerViaje descuentoEur={descuentoFicha} />
      ) : null}
      {ruta.estado === "cancelada" ? <EquisCancelado /> : null}
      {ruta.estado === "cancelada" && textoMotivoCancelacion ? (
        <Card className="border-red-200 bg-red-50/80">
          <p className="text-sm font-semibold text-red-900">
            Motivo de la cancelación
          </p>
          <p className="mt-1 text-sm text-red-950">{textoMotivoCancelacion}</p>
        </Card>
      ) : null}
      </div>

      {!esPropio && user && reservaPendienteId && (
        <Card className="space-y-3 border-amber-200 bg-amber-50/80">
          <p className="text-sm text-amber-950">
            Ya empezaste a reservar este viaje y el pago no se ha completado.
            No se ha cobrado nada.
          </p>
          <CompletarPagoBoton
            reservaId={reservaPendienteId}
            label="Pagar con tarjeta"
            faltaIdentidad={faltaIdentidad}
            identidadInicial={identidadInicial}
          />
        </Card>
      )}

      {!esPropio &&
        user &&
        reservaMiaId &&
        !reservaPendienteId &&
        !ampliar && (
        <Card className="space-y-3">
          <p className="text-center text-sm text-zinc-600">
            Ya tienes una reserva en este viaje.
          </p>
          <Link
            href={`/reservas/${reservaMiaId}`}
            className="inline-flex min-h-11 w-full items-center justify-center rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white"
          >
            Ver mi reserva
          </Link>
        </Card>
      )}

      {ampliar &&
      !esPropio &&
      user &&
      reservaMiaId &&
      !reservaPendienteId ? (
        <Card className="space-y-4 bg-zinc-50 p-3 md:p-4">
          <p className="text-base font-semibold text-zinc-900">
            Modificar mi reserva
          </p>
          <p className="text-sm text-zinc-600">
            Amplía lo que ya pediste.
          </p>
          {ampliarMuestraPlaza ? (
            <OfertasCapacidadReserva
              ofertas={ofertas}
              rutaEstado={ruta.estado === "activa" ? "activa" : "reservada"}
              faltaIdentidad={faltaIdentidad}
              identidadInicial={identidadInicial}
              salidaIso={ruta.fecha_llegada_prevista}
              soloTipo="asiento"
              puntosRuta={puntosDeLaRuta}
              tramoBusqueda={tramoParaFormulario}
              rebajaTramoPendiente={rebajaTramoPendienteMia}
            />
          ) : null}
          {ampliarMuestraBultoOferta ? (
            <OfertasCapacidadReserva
              ofertas={ofertas}
              rutaEstado="reservada"
              faltaIdentidad={faltaIdentidad}
              identidadInicial={identidadInicial}
              salidaIso={ruta.fecha_llegada_prevista}
              soloTipo="bulto"
              puntosRuta={puntosDeLaRuta}
              tramoBusqueda={tramoParaFormulario}
            />
          ) : null}
          {ampliarMuestraBultoOriginal ? (
            <ReservarRutaForm
              rutaId={ruta.id}
              ofreceBulto
              precioBulto={Number(ruta.precio_publicado)}
              precioNetoBulto={Number(ruta.precio_neto)}
              preciosBulto={preciosBultoRuta}
              ofertas={[]}
              faltaIdentidad={faltaIdentidad}
              identidadInicial={identidadInicial}
              salidaIso={ruta.fecha_llegada_prevista}
              puntosRuta={puntosDeLaRuta}
              tramoBusqueda={tramoParaFormulario}
            />
          ) : null}
          {!ampliarTieneHueco ? (
            <p className="text-sm text-zinc-600">
              Ya no queda hueco para ampliar. Vuelve a tu reserva.
            </p>
          ) : null}
          <Link
            href={`/reservas/${reservaMiaId}`}
            className="inline-flex min-h-11 w-full items-center justify-center rounded-xl border border-zinc-300 bg-white px-4 py-2.5 text-sm font-semibold text-zinc-800"
          >
            Volver a mi reserva
          </Link>
        </Card>
      ) : null}

      {mostrarFormulario && (
        <ReservarRutaForm
          rutaId={ruta.id}
          ofreceBulto={ofreceBultoOriginal}
          precioBulto={ofreceBultoOriginal ? Number(ruta.precio_publicado) : null}
          precioNetoBulto={ofreceBultoOriginal ? Number(ruta.precio_neto) : null}
          preciosBulto={preciosBultoRuta}
          ofertas={ofertas.filter((o) => o.tipo === "asiento")}
          inicial={formInicial}
          resumenAsientos={
            tieneAsientos
              ? { ofrecidas: asientoOfrecidas, ocupadas: asientoOcupadas }
              : undefined
          }
          faltaIdentidad={faltaIdentidad}
          identidadInicial={identidadInicial}
          salidaIso={ruta.fecha_llegada_prevista}
          puntosRuta={puntosDeLaRuta}
          tramoBusqueda={tramoParaFormulario}
          descuentoPrimerViaje={descuentoPrimerViaje}
        />
      )}

      {!esPropio &&
        user &&
        !reservaMiaId &&
        ruta.estado === "reservada" &&
        (mostrarFormulario ? bultoExtraLibre : ofertasDisponibles.length > 0) && (
        <Card className="bg-zinc-50">
          <OfertasCapacidadReserva
            ofertas={ofertas}
            rutaEstado="reservada"
            soloTipo={mostrarFormulario ? "bulto" : undefined}
            faltaIdentidad={faltaIdentidad}
            identidadInicial={identidadInicial}
            salidaIso={ruta.fecha_llegada_prevista}
            puntosRuta={puntosDeLaRuta}
            tramoBusqueda={tramoParaFormulario}
            descuentoPrimerViaje={descuentoPrimerViaje}
          />
        </Card>
      )}

      {!esPropio &&
      user &&
      ofertaSobre &&
      (ruta.estado === "activa" || ruta.estado === "reservada") ? (
        <Card className="space-y-3">
          <ReservarSobreForm
            oferta={ofertaSobre}
            faltaIdentidad={faltaIdentidad}
            identidadInicial={identidadInicial}
            puntosRuta={puntosDeLaRuta}
            tramoBusqueda={tramoParaFormulario}
            descuentoPrimerViaje={descuentoPrimerViaje}
          />
        </Card>
      ) : null}

      {esPropio && !conductorAceptaReservas && ruta.estado === "activa" && (
        <ConectarBancoAlPublicar
          payoutsEnabled={false}
          accountId={bancoAccountIdPropio}
          returnPath={`/rutas/${ruta.id}`}
        />
      )}

      {esPropio && puedeAnadirCapacidad && (
        <Card id="anadir-capacidad" className="scroll-mt-24 bg-zinc-50">
          <p className="mb-3 text-sm font-semibold text-zinc-800">
            Añadir más capacidad
          </p>
          {hayBajaYSubeEnViaje ? (
            <p className="mb-3 text-sm font-medium text-emerald-950">
              {TEXTO_PLAZA_TRAMO_ANADIR_CONDUCTOR}
            </p>
          ) : null}
          <AnadirCapacidadForm
            rutaId={ruta.id}
            ofertasExistentes={ofertas}
            bultoPrincipalReservado={ocupacion.bultoOcupado}
            tipoVehiculo={proponente?.vehiculo_tipo ?? null}
          />
          {ofertas.length > 0 && (
            <div className="mt-4 border-t border-zinc-200 pt-4">
              <p className="text-xs font-medium uppercase tracking-wide text-zinc-500">
                Tus ofertas publicadas
              </p>
              <ul className="mt-2 space-y-1 text-sm text-zinc-700">
                {ofertas.map((o) => (
                  <li key={o.id}>
                    {o.tipo === "asiento"
                      ? `${o.plazas_ocupadas}/${o.plazas_totales} plazas · ${formatEur(Number(o.precio_publicado))}/plaza`
                      : `${formatEspacioDisponibleListado(o.espacio_tamano ?? "")} · ${formatEur(Number(o.precio_publicado))}`}
                    {" · "}
                    <span className="text-zinc-500">{o.estado}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </Card>
      )}

      {edicionViaje ? botonEditar("") : null}

      {esPropio && !ruta.en_ciudad && (
        <ButtonLink
          href={`/rutas/nueva?repetir=${ruta.id}`}
          fullWidth
          variant="secondary"
        >
          Repetir este viaje en otra fecha
        </ButtonLink>
      )}

      {esPropio && ruta.estado === "activa" && !tieneAsientos && (
        <p className="text-center text-sm text-zinc-600">
          Este viaje lo has publicado tú.
        </p>
      )}

      {esPropio && ruta.estado === "activa" && (
        <CancelarPublicacionButton id={ruta.id} tipo="ruta" />
      )}

      {!esPropio &&
        !user &&
        (ruta.estado === "activa" ||
          plazasAsientoLibres ||
          tieneCapacidadExtra ||
          Boolean(ofertaSobre)) && (
        <p className="mb-4 text-center text-2xl font-bold leading-snug text-zinc-800">
          <Link
            href={loginHref}
            className="inline-flex items-center rounded-xl bg-emerald-600 px-3 py-1 text-2xl font-bold text-white hover:bg-emerald-700"
          >
            Iniciar sesión
          </Link>{" "}
          para reservar este viaje.
        </p>
      )}
    </div>
  );
}
