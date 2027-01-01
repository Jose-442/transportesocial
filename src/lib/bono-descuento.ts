import { createAdminClient } from "@/lib/supabase/admin";

const MINIMO_COBRO_EUR = 0.5;

function euros(valor: number): number {
  return Math.round(Number(valor) * 100) / 100;
}

/** El descuento no deja el cobro por debajo de lo que cobra el conductor. */
export function parteDescuentoBono(
  saldo: number,
  precioTotal: number,
  precioNeto: number
): number {
  const disponible = euros(saldo);
  const total = euros(precioTotal);
  const neto = euros(precioNeto);
  const margen = euros(total - neto);
  const topeCobro = euros(Math.max(0, total - MINIMO_COBRO_EUR));
  if (disponible < 0.01 || margen < 0.01) return 0;
  return euros(Math.max(0, Math.min(disponible, margen, topeCobro)));
}

function faltaColumna(mensaje: string | undefined): boolean {
  return /descuento_bono|bono_descuento_eur|schema cache|does not exist/i.test(
    mensaje ?? ""
  );
}

/**
 * Aplica el descuento de bono del pasajero al lote pendiente de pago.
 * Deja al menos 0,50 € para que Stripe pueda cobrar.
 */
export async function aplicarDescuentoBonoAlLote(
  clienteId: string,
  reservaIds: string[]
): Promise<void> {
  const admin = createAdminClient();
  if (!admin || reservaIds.length === 0) return;

  await devolverDescuentoBonoSiNoPago(clienteId, reservaIds);
  const { bonosEurosEnabled } = await import("@/lib/bonos-euros-flag");
  if (!bonosEurosEnabled()) return;

  const { data, error } = await admin
    .from("reservas")
    .select("id, precio_total, precio_neto, descuento_bono, estado")
    .in("id", reservaIds)
    .eq("cliente_id", clienteId)
    .eq("estado", "pendiente_pago");
  if (error) {
    if (!faltaColumna(error.message)) {
      console.error("[bono] leer lote descuento", error.message);
    }
    return;
  }

  const filas = data ?? [];
  if (filas.length === 0) return;

  const { data: perfil, error: errorPerfil } = await admin
    .from("profiles")
    .select("bono_descuento_eur")
    .eq("id", clienteId)
    .maybeSingle();
  if (errorPerfil) {
    if (!faltaColumna(errorPerfil.message)) {
      console.error("[bono] leer saldo descuento", errorPerfil.message);
    }
    return;
  }

  const saldo = euros(Number(perfil?.bono_descuento_eur ?? 0));
  if (saldo < 0.01) return;

  const total = euros(
    filas.reduce((suma, fila) => suma + Number(fila.precio_total), 0)
  );
  const maximo = euros(Math.max(0, total - MINIMO_COBRO_EUR));
  let queda = euros(Math.min(saldo, maximo));
  if (queda < 0.01) return;

  const orden = [...filas].sort(
    (a, b) => Number(b.precio_total) - Number(a.precio_total)
  );
  let usado = 0;
  for (const fila of orden) {
    if (queda < 0.01) break;
    const precio = euros(Number(fila.precio_total));
    const parte = parteDescuentoBono(queda, precio, Number(fila.precio_neto));
    if (parte < 0.01) continue;
    const nuevoTotal = euros(precio - parte);
    const { error: errorUpdate } = await admin
      .from("reservas")
      .update({
        precio_total: nuevoTotal,
        comision_plataforma: euros(nuevoTotal - Number(fila.precio_neto)),
        descuento_bono: parte,
      })
      .eq("id", fila.id)
      .eq("estado", "pendiente_pago");
    if (errorUpdate) {
      console.error("[bono] guardar descuento", fila.id, errorUpdate.message);
      continue;
    }
    queda = euros(queda - parte);
    usado = euros(usado + parte);
  }

  if (usado < 0.01) return;

  const { data: saldoCogido, error: errorSaldo } = await admin
    .from("profiles")
    .update({
      bono_descuento_eur: euros(saldo - usado),
      updated_at: new Date().toISOString(),
    })
    .eq("id", clienteId)
    .eq("bono_descuento_eur", saldo)
    .select("id")
    .maybeSingle();
  if (errorSaldo || !saldoCogido) {
    console.error(
      "[bono] bajar saldo descuento",
      errorSaldo?.message ?? "saldo cambiado"
    );
    await devolverDescuentoBonoSiNoPago(clienteId, reservaIds);
  }
}

/**
 * Viaje pagado y luego cancelado: el descuento vuelve al saldo.
 * No cambia el precio ya cobrado.
 */
export async function devolverDescuentoBonoSiViajeCancelado(
  reservaIds: string[]
): Promise<void> {
  const admin = createAdminClient();
  if (!admin || reservaIds.length === 0) return;

  const { data, error } = await admin
    .from("reservas")
    .select("id, cliente_id, descuento_bono, estado, pagada_en")
    .in("id", reservaIds);
  if (error) {
    if (!faltaColumna(error.message)) {
      console.error("[bono] leer descuento de viaje cancelado", error.message);
    }
    return;
  }

  const porCliente = new Map<string, number>();
  for (const fila of data ?? []) {
    const parte = euros(Number(fila.descuento_bono ?? 0));
    if (parte < 0.01) continue;
    if (!fila.pagada_en || fila.estado !== "cancelado") continue;

    const { data: cogida, error: errorUpdate } = await admin
      .from("reservas")
      .update({ descuento_bono: 0 })
      .eq("id", fila.id)
      .eq("estado", "cancelado")
      .eq("descuento_bono", parte)
      .select("id")
      .maybeSingle();
    if (errorUpdate || !cogida) {
      if (errorUpdate) {
        console.error("[bono] marcar descuento devuelto", fila.id, errorUpdate.message);
      }
      continue;
    }
    const clienteId = String(fila.cliente_id);
    porCliente.set(clienteId, euros((porCliente.get(clienteId) ?? 0) + parte));
  }

  for (const [clienteId, devolver] of porCliente) {
    const { data: perfil } = await admin
      .from("profiles")
      .select("bono_descuento_eur")
      .eq("id", clienteId)
      .maybeSingle();
    const saldo = euros(Number(perfil?.bono_descuento_eur ?? 0) + devolver);
    const { error: errorSaldo } = await admin
      .from("profiles")
      .update({
        bono_descuento_eur: saldo,
        updated_at: new Date().toISOString(),
      })
      .eq("id", clienteId);
    if (errorSaldo) {
      console.error("[bono] devolver descuento de viaje cancelado", errorSaldo.message);
    }
  }
}

/** Si el pago no se hizo, el descuento vuelve al saldo del pasajero. */
export async function devolverDescuentoBonoSiNoPago(
  clienteId: string,
  reservaIds: string[]
): Promise<void> {
  const admin = createAdminClient();
  if (!admin || reservaIds.length === 0) return;

  const { data, error } = await admin
    .from("reservas")
    .select(
      "id, precio_total, precio_neto, descuento_bono, estado, pagada_en, descuento_primer_viaje"
    )
    .in("id", reservaIds)
    .eq("cliente_id", clienteId);
  if (error) {
    if (!faltaColumna(error.message)) {
      console.error("[bono] leer descuento a devolver", error.message);
    }
    return;
  }

  let devolver = 0;
  for (const fila of data ?? []) {
    const parte = euros(Number(fila.descuento_bono ?? 0));
    if (parte < 0.01) continue;
    if (fila.pagada_en) continue;

    const totalRestaurado = euros(Number(fila.precio_total) + parte);
    const { error: errorUpdate } = await admin
      .from("reservas")
      .update({
        precio_total: totalRestaurado,
        comision_plataforma: euros(totalRestaurado - Number(fila.precio_neto)),
        descuento_bono: 0,
      })
      .eq("id", fila.id)
      .is("pagada_en", null)
      .eq("descuento_bono", parte);
    if (errorUpdate) {
      console.error("[bono] devolver precio", fila.id, errorUpdate.message);
      continue;
    }
    devolver = euros(devolver + parte);
  }

  if (devolver < 0.01) return;

  const { data: perfil } = await admin
    .from("profiles")
    .select("bono_descuento_eur")
    .eq("id", clienteId)
    .maybeSingle();
  const saldo = euros(Number(perfil?.bono_descuento_eur ?? 0) + devolver);
  const { error: errorSaldo } = await admin
    .from("profiles")
    .update({
      bono_descuento_eur: saldo,
      updated_at: new Date().toISOString(),
    })
    .eq("id", clienteId);
  if (errorSaldo) {
    console.error("[bono] devolver saldo descuento", errorSaldo.message);
  }
}
