import { Card } from "@/components/ui/Card";
import { formatEur } from "@/lib/pricing";

export function RecuadroDescuentoPrimerViaje({
  descuentoEur,
}: {
  descuentoEur: number;
}) {
  if (descuentoEur <= 0) return null;
  return (
    <Card className="border-emerald-200 bg-emerald-50">
      <p className="text-xs font-semibold uppercase tracking-wide text-emerald-800">
        Descuento del primer viaje
      </p>
      <p className="mt-1 text-lg font-bold text-emerald-800">
        −{formatEur(descuentoEur)}
      </p>
    </Card>
  );
}
