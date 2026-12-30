/** Descuento del primer viaje pagado, según el precio que sale en la web. */
export function descuentoPrimerViajeEur(precioWeb: number): number {
  const precio = Math.round(Number(precioWeb) * 100) / 100;
  if (!Number.isFinite(precio) || precio < 20) return 0;
  if (precio <= 45) return 2;
  if (precio <= 100) return 3;
  return 5;
}

/** El descuento no puede dejar el cobro por debajo de lo que cobra el conductor. */
export function descuentoAplicableEur(
  precioWeb: number,
  precioNeto: number
): number {
  const pedido = descuentoPrimerViajeEur(precioWeb);
  const margen = Math.round((Number(precioWeb) - Number(precioNeto)) * 100) / 100;
  if (pedido <= 0 || margen <= 0) return 0;
  return Math.min(pedido, margen);
}
