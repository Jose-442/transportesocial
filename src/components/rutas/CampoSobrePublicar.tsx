"use client";

import { Input } from "@/components/ui/Input";
import { calcPrecioConComision, formatEur } from "@/lib/pricing";
import { textoPrecioEntero } from "@/lib/precio-minimo";
import { FRASE_SOBRE_PUBLICAR, TEXTO_SOBRE } from "@/lib/sobre";

export function CampoSobrePublicar({
  marcado,
  precio,
  onMarcado,
  onPrecio,
  avisoPrecio,
}: {
  marcado: boolean;
  precio: string;
  onMarcado: (value: boolean) => void;
  onPrecio: (value: string) => void;
  avisoPrecio?: string | null;
}) {
  const neto = Number.parseInt(precio, 10) || 0;
  const publicado = neto > 0 ? calcPrecioConComision(neto) : 0;

  return (
    <div className="space-y-3 rounded-xl border border-zinc-200 bg-zinc-50/80 p-3">
      <label className="flex cursor-pointer items-start gap-3 text-sm">
        <input
          type="checkbox"
          checked={marcado}
          onChange={(e) => onMarcado(e.target.checked)}
          className="mt-1 size-4 shrink-0 accent-emerald-600"
        />
        <span className="font-medium leading-snug text-zinc-800">
          {FRASE_SOBRE_PUBLICAR}
        </span>
      </label>
      {marcado ? (
        <>
          <Input
            name="precio_neto_sobre"
            label={`PON PRECIO AL ${TEXTO_SOBRE.toUpperCase()}`}
            type="number"
            inputMode="numeric"
            min="1"
            step="1"
            required
            value={precio}
            error={avisoPrecio ?? undefined}
            onChange={(e) => onPrecio(textoPrecioEntero(e.target.value))}
          />
          {publicado > 0 && !avisoPrecio ? (
            <p className="text-xs text-zinc-600">
              (Precio que verá quien reserve {formatEur(publicado)})
            </p>
          ) : null}
        </>
      ) : null}
    </div>
  );
}
