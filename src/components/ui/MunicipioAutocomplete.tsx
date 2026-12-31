"use client";

import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import {
  etiquetaMunicipio,
  filtrarMunicipios,
  resolverMunicipio,
  type MunicipioEspana,
} from "@/lib/municipios-espana";

type Props = {
  name: string;
  label: string;
  value: string;
  onChange: (nombre: string) => void;
  required?: boolean;
  placeholder?: string;
  error?: string;
  hint?: string;
  hintClassName?: string;
  incluirFrontera?: boolean;
};

export function MunicipioAutocomplete({
  name,
  label,
  value,
  onChange,
  required,
  placeholder = "Escribe la población",
  error,
  hint,
  hintClassName = "text-xs text-zinc-500",
  incluirFrontera = false,
}: Props) {
  const listId = useId();
  const inputId = `${listId}-input`;
  const campoRef = useRef<HTMLDivElement>(null);
  const [inputText, setInputText] = useState(value);
  const [abierto, setAbierto] = useState(false);
  const [abreArriba, setAbreArriba] = useState(false);
  const [resaltado, setResaltado] = useState(0);
  const [sugerencias, setSugerencias] = useState<MunicipioEspana[]>([]);

  useEffect(() => {
    setInputText(value);
  }, [value]);

  useLayoutEffect(() => {
    if (!abierto) return;
    const campo = campoRef.current;
    if (!campo) return;
    const rect = campo.getBoundingClientRect();
    const margenNav = 96;
    const espacioAbajo = window.innerHeight - rect.bottom - margenNav;
    const espacioArriba = rect.top - 8;
    const altoLista = Math.min(192, Math.max(sugerencias.length, 1) * 44);
    setAbreArriba(espacioAbajo < altoLista && espacioArriba > espacioAbajo);
  }, [abierto, sugerencias.length]);

  const actualizarSugerencias = useCallback(
    (texto: string) => {
      setSugerencias(filtrarMunicipios(texto, 10, { incluirFrontera }));
      setResaltado(0);
    },
    [incluirFrontera]
  );

  function seleccionar(municipio: MunicipioEspana) {
    const etiqueta = etiquetaMunicipio(municipio);
    onChange(etiqueta);
    setInputText(etiqueta);
    setAbierto(false);
    setSugerencias([]);
  }

  function onInputChange(texto: string) {
    setInputText(texto);
    if (texto.trim().length >= 2) {
      actualizarSugerencias(texto);
      setAbierto(true);
    } else {
      setSugerencias([]);
      setAbierto(false);
      if (!texto.trim()) onChange("");
    }
  }

  function onBlur() {
    window.setTimeout(() => {
      const resuelto = resolverMunicipio(inputText, { incluirFrontera });
      if (resuelto) {
        const etiqueta = etiquetaMunicipio(resuelto);
        onChange(etiqueta);
        setInputText(etiqueta);
      } else if (value) {
        setInputText(value);
      } else {
        setInputText("");
        onChange("");
      }
      setAbierto(false);
    }, 150);
  }

  function onKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (!abierto || sugerencias.length === 0) {
      if (e.key === "Escape") setAbierto(false);
      return;
    }

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setResaltado((i) => (i + 1) % sugerencias.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setResaltado((i) => (i - 1 + sugerencias.length) % sugerencias.length);
    } else if (e.key === "Enter") {
      e.preventDefault();
      const m = sugerencias[resaltado];
      if (m) seleccionar(m);
    } else if (e.key === "Escape") {
      setAbierto(false);
    }
  }

  return (
    <div
      className="block space-y-1.5"
      data-campo=""
      {...(!value.trim() ? { "data-campo-vacio": "" } : {})}
      {...(error ? { "data-campo-error": "" } : {})}
    >
      <label htmlFor={inputId} className="block">
        <span className="text-sm font-medium text-zinc-800">{label}</span>
        <div ref={campoRef} className="relative mt-1.5">
          <input
            id={inputId}
            name={name}
            type="text"
            role="combobox"
            aria-expanded={abierto}
            aria-autocomplete="list"
            aria-controls={listId}
            autoComplete="off"
            required={required}
            placeholder={placeholder}
            value={inputText}
            onChange={(e) => onInputChange(e.target.value)}
            onFocus={() => {
              if (inputText.trim().length >= 2) {
                actualizarSugerencias(inputText);
                setAbierto(true);
              }
            }}
            onBlur={onBlur}
            onKeyDown={onKeyDown}
            className={[
              "w-full min-h-11 rounded-xl border-2 border-sky-300 bg-sky-50 px-3 py-2 text-base text-emerald-800 placeholder:text-zinc-700 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-200 invalid:border-red-400 invalid:ring-2 invalid:ring-red-100 focus:invalid:border-red-500 focus:invalid:ring-red-200",
              error ? "border-red-400 ring-2 ring-red-100" : "",
            ].join(" ")}
          />
          {abierto && sugerencias.length > 0 && (
            <ul
              id={listId}
              role="listbox"
              className={[
                "absolute z-50 max-h-48 w-full overflow-y-auto overscroll-contain rounded-xl border-2 border-sky-400 bg-sky-100 py-1 shadow-lg",
                abreArriba ? "bottom-full mb-1" : "top-full mt-1",
              ].join(" ")}
            >
              {sugerencias.map((municipio, index) => (
                <li
                  key={`${municipio.codigoIne ?? municipio.nombre}-${municipio.provincia}`}
                >
                  <button
                    type="button"
                    role="option"
                    aria-selected={index === resaltado}
                    className={[
                      "flex min-h-11 w-full items-center px-3 py-2 text-left text-sm text-sky-950",
                      index === resaltado
                        ? "bg-sky-300 font-semibold"
                        : "bg-sky-100 hover:bg-sky-200",
                    ].join(" ")}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => seleccionar(municipio)}
                  >
                    {etiquetaMunicipio(municipio)}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </label>
      {hint && !error && <p className={hintClassName}>{hint}</p>}
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
}
