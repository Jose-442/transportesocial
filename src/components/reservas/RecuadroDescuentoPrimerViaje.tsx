import { Card } from "@/components/ui/Card";
import { formatEur } from "@/lib/pricing";

export function GloboDescuentoPrimerViaje({
  descuentoEur,
}: {
  descuentoEur: number;
}) {
  if (descuentoEur <= 0) return null;
  return (
    <span className="inline-flex items-center rounded-full bg-teal-100 px-2.5 py-1 text-xs font-semibold text-teal-800 md:hidden">
      Descuento del primer viaje −{formatEur(descuentoEur)}
    </span>
  );
}

export function RecuadroDescuentoPrimerViaje({
  descuentoEur,
}: {
  descuentoEur: number;
}) {
  if (descuentoEur <= 0) return null;
  return (
    <Card className="hidden border-emerald-200 bg-emerald-50 md:block">
      <p className="text-sm font-semibold text-emerald-800">
        Descuento del primer viaje −{formatEur(descuentoEur)}
      </p>
    </Card>
  );
}
