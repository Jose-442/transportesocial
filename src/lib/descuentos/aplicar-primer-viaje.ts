import type { SupabaseClient } from "@supabase/supabase-js";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  normalizarDocumentoIdentidad,
  normalizarTelefonoEs,
} from "@/lib/identidad";
import { descuentoAplicableEur } from "@/lib/descuentos/primer-viaje";

const ESTADOS_YA_PAGADOS = [
  "pendiente_aprobacion",
  "confirmada",
  "pagado_escrow",
  "en_transito",
  "entregado",
  "disputa",
  "liberado",
] as const;

type FilaCobro = {
  id: string;
  precio_neto: number;
  precio_total: number;
  descuento_primer_viaje?: number | null;
};

function euros(value: number): number {
  return Math.round(Number(value) * 100) / 100;
}

function faltaTabla(message: string | undefined): boolean {
  return /descuento_primer_viaje|descuentos_primer_viaje|schema cache|does not exist/i.test(
    message ?? ""
  );
}

async function idsConViajePagado(
  admin: SupabaseClient,
  clienteIds: string[]
): Promise<boolean> {
  if (clienteIds.length === 0) return false;
  const { data, error } = await admin
    .from("reservas")
    .select("id, estado, pagada_en")
    .in("cliente_id", clienteIds)
    .limit(200);
  if (error) {
    console.error("[descuento] mirar viajes pagados", error.message);
    return true;
  }
  return (data ?? []).some((fila) => {
    if (fila.pagada_en) return true;
    return (ESTADOS_YA_PAGADOS as readonly string[]).includes(String(fila.estado));
  });
}

/** True si esta cuenta, o el mismo DNI o teléfono, aún no ha pagado un viaje. */
export async function puedeDescuentoPrimerViaje(
  clienteId: string
): Promise<boolean> {
  const admin = createAdminClient();
  if (!admin) return false;

  const { data: perfil, error } = await admin
    .from("profiles")
    .select("id, phone, documento_identidad")
    .eq("id", clienteId)
    .maybeSingle();
  if (error || !perfil) return false;

  const documento = normalizarDocumentoIdentidad(
    String(perfil.documento_identidad ?? "")
  );
  const telefono = normalizarTelefonoEs(String(perfil.phone ?? ""));

  const { data: perfiles, error: errorPerfiles } = await admin
    .from("profiles")
    .select("id, phone, documento_identidad");
  if (errorPerfiles) {
    console.error("[descuento] leer perfiles", errorPerfiles.message);
    return false;
  }

  const mismos = (perfiles ?? [])
    .filter((otro) => {
      if (otro.id === clienteId) return true;
      const docOtro = normalizarDocumentoIdentidad(
        String(otro.documento_identidad ?? "")
      );
      const telOtro = normalizarTelefonoEs(String(otro.phone ?? ""));
      if (documento && docOtro === documento) return true;
      if (telefono && telOtro === telefono) return true;
      return false;
    })
    .map((otro) => String(otro.id));

  if (await idsConViajePagado(admin, mismos)) return false;

  const consultas = [
    admin
      .from("descuentos_primer_viaje")
      .select("cliente_id, pagado_en")
      .eq("cliente_id", clienteId)
      .not("pagado_en", "is", null)
      .limit(1),
  ];
  if (documento) {
    consultas.push(
      admin
        .from("descuentos_primer_viaje")
        .select("cliente_id, pagado_en")
        .eq("documento", documento)
        .not("pagado_en", "is", null)
        .limit(1)
    );
  }
  if (telefono) {
    consultas.push(
      admin
        .from("descuentos_primer_viaje")
        .select("cliente_id, pagado_en")
        .eq("telefono", telefono)
        .not("pagado_en", "is", null)
        .limit(1)
    );
  }

  for (const consulta of consultas) {
    const { data: usados, error: errorUso } = await consulta;
    if (errorUso) {
      if (faltaTabla(errorUso.message)) return false;
      console.error("[descuento] leer usos", errorUso.message);
      return false;
    }
    if ((usados ?? []).length > 0) return false;
  }

  return true;
}

function reservaYaPagada(fila: {
  estado?: string | null;
  pagada_en?: string | null;
}): boolean {
  if (fila.pagada_en) return true;
  return (ESTADOS_YA_PAGADOS as readonly string[]).includes(String(fila.estado));
}

/**
 * Guarda DNI y teléfono de quien ya pagó un viaje.
 * Así, si cancela la cuenta y vuelve, no recupera el descuento.
 */
export async function guardarViajeYaPagado(
  clienteId: string
): Promise<boolean> {
  const admin = createAdminClient();
  if (!admin) return false;

  const { data: perfil, error: errorPerfil } = await admin
    .from("profiles")
    .select("phone, documento_identidad")
    .eq("id", clienteId)
    .maybeSingle();
  if (errorPerfil) {
    if (faltaTabla(errorPerfil.message)) return false;
    console.error("[descuento] leer ficha pagada", errorPerfil.message);
    return false;
  }

  const { data: reservas, error: errorReservas } = await admin
    .from("reservas")
    .select("id, estado, pagada_en")
    .eq("cliente_id", clienteId)
    .limit(200);
  if (errorReservas) {
    console.error("[descuento] leer viajes pagados", errorReservas.message);
    return false;
  }

  const ids = (reservas ?? [])
    .filter((fila) => reservaYaPagada(fila))
    .map((fila) => String(fila.id));
  if (ids.length === 0) return true;

  const documento = normalizarDocumentoIdentidad(
    String(perfil?.documento_identidad ?? "")
  );
  const telefono = normalizarTelefonoEs(String(perfil?.phone ?? ""));

  const { error } = await admin.from("descuentos_primer_viaje").upsert(
    {
      cliente_id: clienteId,
      documento,
      telefono,
      reserva_ids: ids,
      pagado_en: new Date().toISOString(),
    },
    { onConflict: "cliente_id" }
  );
  if (!error) return true;
  if (faltaTabla(error.message)) return false;
  if (/duplicate|unique/i.test(error.message)) return true;
  console.error("[descuento] guardar viaje pagado", error.message);
  return false;
}

function mismosIds(a: string[], b: string[]): boolean {
  if (a.length !== b.length) return false;
  const left = [...a].sort();
  const right = [...b].sort();
  return left.every((id, i) => id === right[i]);
}

/**
 * Deja el lote pendiente con el descuento del primer viaje, o lo quita
 * si ya no corresponde. Si falta el SQL, no toca el precio.
 */
export async function aplicarDescuentoPrimerViajeAlLote(
  clienteId: string,
  reservaIds: string[]
): Promise<void> {
  const admin = createAdminClient();
  if (!admin || reservaIds.length === 0) return;

  const { data, error } = await admin
    .from("reservas")
    .select("id, precio_neto, precio_total, descuento_primer_viaje, estado")
    .in("id", reservaIds)
    .eq("cliente_id", clienteId)
    .eq("estado", "pendiente_pago");
  if (error) {
    if (!faltaTabla(error.message)) {
      console.error("[descuento] leer lote", error.message);
    }
    return;
  }

  const filas = (data ?? []) as FilaCobro[];
  if (filas.length === 0) return;

  const { data: otrasPendientes } = await admin
    .from("reservas")
    .select("id, precio_neto, precio_total, descuento_primer_viaje")
    .eq("cliente_id", clienteId)
    .eq("estado", "pendiente_pago")
    .gt("descuento_primer_viaje", 0);
  for (const otra of otrasPendientes ?? []) {
    if (reservaIds.includes(String(otra.id))) continue;
    const llenoOtra = euros(
      Number(otra.precio_total) + Number(otra.descuento_primer_viaje ?? 0)
    );
    await admin
      .from("reservas")
      .update({
        precio_total: llenoOtra,
        comision_plataforma: euros(llenoOtra - Number(otra.precio_neto)),
        descuento_primer_viaje: 0,
      })
      .eq("id", otra.id)
      .eq("estado", "pendiente_pago");
  }

  const lleno = filas.map((fila) => ({
    ...fila,
    precio_neto: euros(fila.precio_neto),
    precio_lleno: euros(
      Number(fila.precio_total) + Number(fila.descuento_primer_viaje ?? 0)
    ),
  }));
  const precioWeb = euros(lleno.reduce((sum, fila) => sum + fila.precio_lleno, 0));
  const precioNeto = euros(lleno.reduce((sum, fila) => sum + fila.precio_neto, 0));

  const { data: uso } = await admin
    .from("descuentos_primer_viaje")
    .select("cliente_id, reserva_ids, pagado_en")
    .eq("cliente_id", clienteId)
    .maybeSingle();

  const mismoLote =
    uso &&
    !uso.pagado_en &&
    mismosIds(
      ((uso.reserva_ids as string[]) ?? []).map(String),
      lleno.map((fila) => fila.id)
    );

  let descuento = 0;
  if (mismoLote || (await puedeDescuentoPrimerViaje(clienteId))) {
    descuento = descuentoAplicableEur(precioWeb, precioNeto);
  }

  if (descuento > 0 && !mismoLote) {
    const { data: perfil } = await admin
      .from("profiles")
      .select("phone, documento_identidad")
      .eq("id", clienteId)
      .maybeSingle();
    const { error: errorClaim } = await admin.from("descuentos_primer_viaje").upsert(
      {
        cliente_id: clienteId,
        documento: normalizarDocumentoIdentidad(
          String(perfil?.documento_identidad ?? "")
        ),
        telefono: normalizarTelefonoEs(String(perfil?.phone ?? "")),
        reserva_ids: lleno.map((fila) => fila.id),
        pagado_en: null,
      },
      { onConflict: "cliente_id" }
    );
    if (errorClaim) {
      console.error("[descuento] reservar uso", errorClaim.message);
      descuento = 0;
    }
  }

  if (descuento <= 0 && uso && !uso.pagado_en) {
    await admin
      .from("descuentos_primer_viaje")
      .delete()
      .eq("cliente_id", clienteId)
      .is("pagado_en", null);
  }

  const orden = [...lleno].sort((a, b) => b.precio_lleno - a.precio_lleno);
  let queda = descuento;
  for (const fila of orden) {
    const margen = euros(fila.precio_lleno - fila.precio_neto);
    const parte = Math.min(queda, Math.max(0, margen));
    queda = euros(queda - parte);
    const nuevoTotal = euros(fila.precio_lleno - parte);
    const { error: errorUpdate } = await admin
      .from("reservas")
      .update({
        precio_total: nuevoTotal,
        comision_plataforma: euros(nuevoTotal - fila.precio_neto),
        descuento_primer_viaje: parte,
      })
      .eq("id", fila.id)
      .eq("estado", "pendiente_pago");
    if (errorUpdate) {
      console.error("[descuento] guardar precio", fila.id, errorUpdate.message);
    }
  }
}

export async function marcarDescuentoPrimerViajePagado(
  clienteId: string
): Promise<void> {
  await guardarViajeYaPagado(clienteId);
}

export async function liberarDescuentoPrimerViajeSiNoPago(
  clienteId: string,
  reservaIds: string[]
): Promise<void> {
  const admin = createAdminClient();
  if (!admin || reservaIds.length === 0) return;
  const { data: uso, error } = await admin
    .from("descuentos_primer_viaje")
    .select("reserva_ids, pagado_en")
    .eq("cliente_id", clienteId)
    .maybeSingle();
  if (error || !uso || uso.pagado_en) return;
  const ids = ((uso.reserva_ids as string[]) ?? []).map(String);
  if (!ids.some((id) => reservaIds.includes(id))) return;

  const { data: siguen } = await admin
    .from("reservas")
    .select("id")
    .in("id", ids)
    .eq("estado", "pendiente_pago");
  if ((siguen ?? []).length > 0) return;

  await admin
    .from("descuentos_primer_viaje")
    .delete()
    .eq("cliente_id", clienteId)
    .is("pagado_en", null);
}
