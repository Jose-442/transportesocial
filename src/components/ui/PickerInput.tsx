"use client";

import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  daysInMonth,
  formatDateFromMonthDay,
  formatTime,
  parseDate,
  parseTime,
  resolveYearForMonthDay,
} from "@/lib/datetime-form";
import { scrollAlCampo } from "@/lib/scroll-campo";

type FieldProps = {
  label: string;
  hint?: string;
  error?: string;
};

const HOUR_OPTIONS = Array.from({ length: 24 }, (_, i) => {
  const value = String(i).padStart(2, "0");
  return { value, label: value };
});

const MINUTE_OPTIONS = ["00", "15", "30", "45"].map((value) => ({
  value,
  label: value,
}));

const MONTH_OPTIONS = [
  { value: "01", label: "Enero" },
  { value: "02", label: "Febrero" },
  { value: "03", label: "Marzo" },
  { value: "04", label: "Abril" },
  { value: "05", label: "Mayo" },
  { value: "06", label: "Junio" },
  { value: "07", label: "Julio" },
  { value: "08", label: "Agosto" },
  { value: "09", label: "Septiembre" },
  { value: "10", label: "Octubre" },
  { value: "11", label: "Noviembre" },
  { value: "12", label: "Diciembre" },
];

const selectClassName =
  "w-full min-h-11 cursor-pointer rounded-xl border border-zinc-200 bg-white px-3 py-2 text-base focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-200 invalid:border-red-400 invalid:ring-2 invalid:ring-red-100 focus:invalid:border-red-500 focus:invalid:ring-red-200";

function selectClasses(hasError?: boolean, vacio?: boolean) {
  const color = vacio ? "text-zinc-700" : "text-emerald-800";
  return hasError
    ? `${selectClassName} ${color} border-red-400 ring-2 ring-red-100 focus:border-red-500 focus:ring-red-200`
    : `${selectClassName} ${color}`;
}

type GridSelectHandle = { abrir: () => void };

const GridSelectField = forwardRef<
  GridSelectHandle,
  {
    error?: boolean;
    disabled?: boolean;
    value: string;
    options: { value: string; label: string }[];
    onChange: (value: string) => void;
    ariaLabel: string;
    listLabel: string;
    placeholder: string;
    disabledPlaceholder?: string;
    columns?: 3 | 4 | 6 | 7;
    abrirAbajo?: boolean;
    /** Si ya hay un valor, el desplegable ofrece quitarlo. */
    permiteQuitar?: boolean;
  }
>(function GridSelectField(
  {
    error,
    disabled,
    value,
    options,
    onChange,
    ariaLabel,
    listLabel,
    placeholder,
    disabledPlaceholder,
    columns = 4,
    abrirAbajo = false,
    permiteQuitar = false,
  },
  ref
) {
  const [open, setOpen] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);
  const raizRef = useRef<HTMLDivElement>(null);
  const texto = disabled
    ? disabledPlaceholder ?? placeholder
    : value
      ? options.find((opt) => opt.value === value)?.label ?? value
      : placeholder;

  useEffect(() => {
    if (!open) return;
    function onDoc(e: MouseEvent) {
      if (!boxRef.current?.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  useEffect(() => {
    if (disabled) setOpen(false);
  }, [disabled]);

  useEffect(() => {
    if (!open || !abrirAbajo) return;
    const lista = boxRef.current?.querySelector("[role='listbox']");
    if (!(lista instanceof HTMLElement)) return;
    const menu = document.querySelector("nav.fixed.bottom-0");
    const menuAlto =
      menu instanceof HTMLElement
        ? Math.ceil(menu.getBoundingClientRect().height)
        : 140;
    const limite = window.innerHeight - menuAlto - 20;
    const falta = Math.ceil(lista.getBoundingClientRect().bottom - limite);
    const maximo = document.documentElement.scrollHeight - window.innerHeight;
    const margen = Math.max(0, falta - (maximo - window.scrollY));
    let hueco: HTMLDivElement | null = null;
    if (margen > 8) {
      hueco = document.createElement("div");
      hueco.setAttribute("aria-hidden", "true");
      hueco.style.height = `${margen + 12}px`;
      document.body.appendChild(hueco);
    }
    scrollAlCampo(lista);
    return () => {
      hueco?.remove();
    };
  }, [open, abrirAbajo]);

  useImperativeHandle(ref, () => ({
    abrir() {
      if (disabled) return;
      const raiz = raizRef.current;
      if (!raiz) return;
      const select = raiz.querySelector("select");
      const boton = raiz.querySelector("button");
      const visible =
        select && select.getClientRects().length > 0
          ? select
          : boton && boton.getClientRects().length > 0
            ? boton
            : null;
      if (visible instanceof HTMLSelectElement) {
        visible.focus();
        try {
          visible.showPicker();
        } catch {
          // El navegador solo abre la lista si el gesto del usuario sigue activo.
        }
      } else if (visible instanceof HTMLButtonElement) {
        visible.focus();
        setOpen(true);
      }
    },
  }));

  return (
    <div ref={raizRef}>
      <select
        aria-label={ariaLabel}
        className={`${selectClasses(error, disabled || !value)} md:hidden`}
        value={value}
        disabled={disabled}
        onChange={(e) =>
          onChange(e.target.value === "__quitar" ? "" : e.target.value)
        }
      >
        {disabled ? (
          <option value="">{disabledPlaceholder ?? placeholder}</option>
        ) : (
          <>
            <option value="" disabled hidden>
              {placeholder}
            </option>
            {permiteQuitar && value ? (
              <option value="__quitar">Quitar</option>
            ) : null}
            {options.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </>
        )}
      </select>
      <div ref={boxRef} className="relative hidden md:block">
        <button
          type="button"
          aria-label={ariaLabel}
          aria-haspopup="listbox"
          aria-expanded={open}
          disabled={disabled}
          className={`${selectClasses(error, disabled || !value)} text-left`}
          onClick={() => {
            if (!disabled) setOpen((prev) => !prev);
          }}
        >
          {texto}
        </button>
        {open && !disabled && (
          <div
            role="listbox"
            aria-label={listLabel}
            className={[
              "absolute z-[60] max-w-[calc(100vw-2rem)] rounded-xl border border-zinc-200 bg-white p-2 shadow-lg",
              columns === 3 ? "w-[24rem]" : "w-[19rem]",
              abrirAbajo
                ? "top-full left-0 mt-1"
                : columns === 3
                  ? "bottom-full left-0 mb-1"
                  : "bottom-full right-0 mb-1",
            ].join(" ")}
          >
            {permiteQuitar && value ? (
              <button
                type="button"
                className="mb-1 min-h-8 w-full cursor-pointer rounded-md px-2 text-sm font-semibold text-zinc-700 hover:bg-zinc-100"
                onClick={() => {
                  onChange("");
                  setOpen(false);
                }}
              >
                Quitar
              </button>
            ) : null}
            <div
              className={
                columns === 7
                  ? "grid grid-cols-7 gap-0.5"
                  : columns === 6
                    ? "grid grid-cols-6 gap-1"
                    : columns === 3
                      ? "grid grid-cols-3 gap-1"
                      : "grid grid-cols-4 gap-1"
              }
            >
              {options.map((opt) => {
                const elegido = opt.value === value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    role="option"
                    aria-selected={elegido}
                    className={[
                      "min-h-8 cursor-pointer rounded-md px-1 text-sm font-medium",
                      elegido
                        ? "bg-emerald-600 text-white"
                        : "text-zinc-800 hover:bg-emerald-50",
                    ].join(" ")}
                    onClick={() => {
                      onChange(opt.value);
                      setOpen(false);
                    }}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
});

type MonthDayParts = { month: string; day: string };

function parseMonthDay(value: string): MonthDayParts {
  const { month, day } = parseDate(value);
  return { month, day };
}

type DatePickerInputProps = Omit<FieldProps, "label"> & {
  label?: string;
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
  name?: string;
};

export function DatePickerInput({
  label,
  hint,
  error,
  value,
  onChange,
  required,
  name,
}: DatePickerInputProps) {
  const [parts, setParts] = useState<MonthDayParts>(() => parseMonthDay(value));
  const diaRef = useRef<GridSelectHandle>(null);
  const abrirDia = useRef(false);

  useEffect(() => {
    const parsed = parseMonthDay(value);
    if (parsed.month && parsed.day) {
      setParts(parsed);
    } else if (parsed.month) {
      setParts({ month: parsed.month, day: "" });
    } else if (!value) {
      setParts({ month: "", day: "" });
    }
  }, [value]);

  useEffect(() => {
    if (!abrirDia.current || !parts.month || parts.day) return;
    abrirDia.current = false;
    diaRef.current?.abrir();
  }, [parts.month, parts.day]);

  const faltaElDia = Boolean(error && parts.month && !parts.day);

  const dayOptions = useMemo(() => {
    if (!parts.month) return [];
    const year = parseInt(
      resolveYearForMonthDay(parts.month, parts.day || "01"),
      10
    );
    const month = parseInt(parts.month, 10);
    const max = daysInMonth(year, month);
    return Array.from({ length: max }, (_, i) => {
      const d = String(i + 1).padStart(2, "0");
      return { value: d, label: d };
    });
  }, [parts.month, parts.day]);

  const sePuedeQuitar = !required;

  function update(part: "month" | "day", next: string) {
    if (!next) {
      if (part === "month") {
        setParts({ month: "", day: "" });
        onChange("");
      } else {
        setParts({ month: parts.month, day: "" });
        onChange(formatDateFromMonthDay(parts.month, ""));
      }
      return;
    }

    const nextMonth = part === "month" ? next : parts.month;
    let nextDay = part === "day" ? next : parts.day;

    if (nextMonth && nextDay) {
      const year = parseInt(resolveYearForMonthDay(nextMonth, nextDay), 10);
      const month = parseInt(nextMonth, 10);
      const max = daysInMonth(year, month);
      if (parseInt(nextDay, 10) > max) {
        nextDay = String(max).padStart(2, "0");
      }
    }

    const newParts = { month: nextMonth, day: nextDay };
    setParts(newParts);
    onChange(formatDateFromMonthDay(nextMonth, nextDay));
    if (part === "month" && nextMonth && !nextDay) abrirDia.current = true;
  }

  // Vacío hasta tener mes Y día: si no, al elegir mes salta a Hora y se abren los dos.
  const fechaIncompleta = !parts.month || !parts.day;

  return (
    <fieldset
      className="space-y-1.5"
      data-campo=""
      {...(fechaIncompleta ? { "data-campo-vacio": "" } : {})}
      {...(error ? { "data-campo-error": "" } : {})}
    >
      {label ? (
        <legend className="text-sm font-medium text-zinc-800">{label}</legend>
      ) : (
        <legend className="sr-only">Fecha</legend>
      )}
      {name && (
        <input type="hidden" name={name} value={value} required={required} />
      )}
      <div className="grid grid-cols-2 gap-2 sm:gap-3">
        <label className="block space-y-1">
          <span className="text-sm font-medium text-zinc-900">Mes</span>
          <GridSelectField
            error={Boolean(error) && !faltaElDia}
            value={parts.month}
            options={MONTH_OPTIONS}
            onChange={(next) => update("month", next)}
            ariaLabel="Mes"
            listLabel="Mes"
            placeholder="Mes"
            columns={3}
            abrirAbajo
            permiteQuitar={sePuedeQuitar}
          />
        </label>
        <div className="space-y-1">
          <label className="block space-y-1">
            <span className="text-sm font-medium text-zinc-900">Día</span>
            <GridSelectField
              ref={diaRef}
              error={!!error}
              disabled={!parts.month}
              value={parts.day}
              options={dayOptions}
              onChange={(next) => update("day", next)}
              ariaLabel="Día"
              listLabel="Día del mes"
              placeholder="Día"
              disabledPlaceholder="Elige mes primero"
              columns={7}
              abrirAbajo
              permiteQuitar={sePuedeQuitar}
            />
          </label>
          {faltaElDia && <p className="text-xs text-red-600">{error}</p>}
        </div>
      </div>
      {hint && !error && <p className="text-xs text-zinc-500">{hint}</p>}
      {error && !faltaElDia && (
        <p className="text-xs text-red-600">{error}</p>
      )}
    </fieldset>
  );
}

type TimePickerInputProps = FieldProps & {
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
  name?: string;
};

export function TimePickerInput({
  label,
  hint,
  error,
  value,
  onChange,
  required,
  name,
}: TimePickerInputProps) {
  const { hour, minute } = parseTime(value);

  function updateHour(nextHour: string) {
    onChange(formatTime(nextHour, minute || "00"));
  }

  function updateMinute(nextMinute: string) {
    if (!hour) return;
    onChange(formatTime(hour, nextMinute));
  }

  return (
    <fieldset
      className="space-y-1.5"
      data-campo=""
      {...(!value ? { "data-campo-vacio": "" } : {})}
      {...(error ? { "data-campo-error": "" } : {})}
    >
      <legend className="text-sm font-medium text-zinc-800">{label}</legend>
      {name && (
        <input type="hidden" name={name} value={value} required={required} />
      )}
      <div className="grid grid-cols-2 gap-3">
        <label className="block space-y-1">
          <span className="text-xs text-zinc-500">Hora</span>
          <GridSelectField
            error={!!error}
            value={hour}
            options={HOUR_OPTIONS}
            onChange={updateHour}
            ariaLabel="Hora"
            listLabel="Hora"
            placeholder="Elige hora"
            columns={6}
            abrirAbajo
          />
        </label>
        <label className="block space-y-1">
          <span className="text-xs text-zinc-500">Minutos</span>
          <select
            aria-label="Minutos"
            className={selectClasses(!!error, !minute)}
            value={minute}
            onChange={(e) => updateMinute(e.target.value)}
          >
            <option value="" disabled hidden>
              Elige minutos
            </option>
            {MINUTE_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </label>
      </div>
      {hint && !error && <p className="text-xs text-zinc-500">{hint}</p>}
      {error && (
        <p className="text-lg font-medium leading-snug text-red-600">{error}</p>
      )}
    </fieldset>
  );
}
