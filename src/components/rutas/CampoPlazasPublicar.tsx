"use client";

export function CampoPlazasPublicar({
  value,
  onChange,
  tope,
  error,
  botonClase,
}: {
  value: string;
  onChange: (value: string) => void;
  /** 1 en moto. null = sin tope. */
  tope: number | null;
  error?: string;
  botonClase: (activo: boolean) => string;
}) {
  if (tope === 1) {
    return (
      <div className="space-y-2">
        <p className="text-xs text-zinc-500">En moto solo 1 plaza.</p>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => onChange("1")}
            className={botonClase(value === "1")}
          >
            1
          </button>
        </div>
        {error ? <p className="text-sm text-red-700">{error}</p> : null}
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <label className="block space-y-1.5">
        <span className="text-sm font-medium text-zinc-800">
          Número de plazas
        </span>
        <input
          type="number"
          inputMode="numeric"
          min={1}
          step={1}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full min-h-11 rounded-xl border border-zinc-200 bg-white px-3 py-2 text-base text-emerald-800 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-200"
        />
      </label>
      {error ? <p className="text-sm text-red-700">{error}</p> : null}
    </div>
  );
}
