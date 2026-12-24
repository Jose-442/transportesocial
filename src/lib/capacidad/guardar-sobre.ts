import type { SupabaseClient } from "@supabase/supabase-js";
import { supabaseErrorMessage } from "@/lib/supabase/errors";
import { PLAZAS_OFERTA_SOBRE, type SobrePublicado } from "@/lib/sobre";

const ESTADOS_EN_CURSO = [
  "pendiente_pago",
  "pendiente_aprobacion",
  "confirmada",
  "pagado_escrow",
  "en_transito",
  "entregado",
  "disputa",
];

export async function guardarOfertaSobre(
  supabase: SupabaseClient,
  rutaId: string,
  sobre: SobrePublicado
): Promise<{ error?: string }> {
  const { data: actuales, error: leerError } = await supabase
    .from("ofertas_capacidad")
    .select("id, precio_neto")
    .eq("ruta_conductor_id", rutaId)
    .eq("tipo", "sobre");

  if (leerError) {
    if (/sobre|invalid input value|enum/i.test(leerError.message)) {
      return {
        error:
          "Falta pegar el SQL del sobre o cajita en Supabase. Sin eso no se puede publicar.",
      };
    }
    return { error: supabaseErrorMessage(leerError) };
  }

  const filas = actuales ?? [];

  if (!sobre.activo) {
    if (filas.length === 0) return {};
    const ids = filas.map((fila) => fila.id);
    const { count } = await supabase
      .from("reservas")
      .select("id", { count: "exact", head: true })
      .in("oferta_capacidad_id", ids)
      .in("estado", ESTADOS_EN_CURSO);
    if ((count ?? 0) > 0) {
      return {
        error: "No se puede quitar el sobre o la cajita: ya hay una reserva.",
      };
    }
    const { error } = await supabase
      .from("ofertas_capacidad")
      .delete()
      .eq("ruta_conductor_id", rutaId)
      .eq("tipo", "sobre");
    if (error) return { error: supabaseErrorMessage(error) };
    return {};
  }

  if (sobre.neto == null || sobre.publicado == null) {
    return { error: "Indica el precio del sobre o cajita muy pequeña." };
  }

  if (filas.length === 0) {
    const { error } = await supabase.from("ofertas_capacidad").insert({
      ruta_conductor_id: rutaId,
      tipo: "sobre",
      plazas_totales: PLAZAS_OFERTA_SOBRE,
      plazas_ocupadas: 0,
      precio_neto: sobre.neto,
      precio_publicado: sobre.publicado,
      estado: "disponible",
    });
    if (error) {
      if (/sobre|invalid input value|enum|row-level security/i.test(error.message)) {
        return {
          error:
            "Falta pegar el SQL del sobre o cajita en Supabase. Sin eso no se puede publicar.",
        };
      }
      return { error: supabaseErrorMessage(error) };
    }
    return {};
  }

  const { error } = await supabase
    .from("ofertas_capacidad")
    .update({
      precio_neto: sobre.neto,
      precio_publicado: sobre.publicado,
      plazas_totales: PLAZAS_OFERTA_SOBRE,
      estado: "disponible",
    })
    .eq("id", filas[0].id);
  if (error) return { error: supabaseErrorMessage(error) };
  return {};
}

/** El sobre no deja el viaje como reservado ni lleno. */
export async function rutaSoloTieneReservasDeSobre(
  supabase: SupabaseClient,
  rutaId: string
): Promise<boolean> {
  const { data: reservas } = await supabase
    .from("reservas")
    .select("id, tipo, oferta_capacidad_id, estado")
    .eq("ruta_conductor_id", rutaId)
    .in("estado", [
      "pendiente_pago",
      "pendiente_aprobacion",
      "confirmada",
      "pagado_escrow",
      "en_transito",
      "entregado",
      "disputa",
    ]);
  const lista = reservas ?? [];
  if (lista.length === 0) return false;
  const ofertaIds = lista
    .map((fila) => fila.oferta_capacidad_id)
    .filter((id): id is string => Boolean(id));
  if (ofertaIds.length !== lista.length) return false;
  const { data: ofertas } = await supabase
    .from("ofertas_capacidad")
    .select("id, tipo")
    .in("id", ofertaIds);
  const tipos = new Map((ofertas ?? []).map((fila) => [fila.id, fila.tipo]));
  return lista.every(
    (fila) =>
      fila.tipo === "capacidad_extra" &&
      tipos.get(fila.oferta_capacidad_id ?? "") === "sobre"
  );
}
