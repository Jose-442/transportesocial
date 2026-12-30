import { formatEur } from "@/lib/pricing";
import type { LineaDesglose } from "@/lib/precios/desglose-pago";

export function DesglosePrecio({
  lineas,
  totalCentimos,
  descuentoCentimos = 0,
}: {
  lineas: LineaDesglose[];
  totalCentimos: number;
  descuentoCentimos?: number;
}) {
  if (totalCentimos <= 0 || lineas.length === 0) return null;
  const descuento = Math.max(0, Math.round(descuentoCentimos));
  const totalFinal = Math.max(0, totalCentimos - descuento);

  return (
    <div className="space-y-1 text-sm text-zinc-800">
      {lineas.map((linea, index) => (
        <div key={`${linea.concepto}-${index}`} className="flex justify-between gap-3">
          <span>{linea.concepto}</span>
          <span>{formatEur(linea.centimos / 100)}</span>
        </div>
      ))}
      {descuento > 0 ? (
        <div className="flex justify-between gap-3 text-emerald-800">
          <span>Descuento del primer viaje</span>
          <span>−{formatEur(descuento / 100)}</span>
        </div>
      ) : null}
      <div className="flex justify-between gap-3 font-semibold text-emerald-700">
        <span>Total</span>
        <span>{formatEur(totalFinal / 100)}</span>
      </div>
    </div>
  );
}
