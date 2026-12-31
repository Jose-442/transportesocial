"use client";

import {
  useEffect,
  useId,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
} from "react";
import { createPortal } from "react-dom";
import type { SelectOption } from "@/components/ui/Select";

type Props = {
  label: string;
  value: string;
  options: SelectOption[];
  placeholder?: string;
  disabled?: boolean;
  onChange: (value: string) => void;
};

function textoBusqueda(valor: string): string {
  return valor
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("es");
}

/**
 * Al abrir: pantalla fija entre cabecera y menú inferior.
 * Arriba siempre se ve la etiqueta (Desde/Hasta) y la casilla de filtrar.
 */
export function DesplegableCiudad({
  label,
  value,
  options,
  placeholder = "Selecciona…",
  disabled = false,
  onChange,
}: Props) {
  const tituloId = useId();
  const [abierto, setAbierto] = useState(false);
  const [consulta, setConsulta] = useState("");
  const [activo, setActivo] = useState(0);
  const [montado, setMontado] = useState(false);
  const [hueco, setHueco] = useState({ top: 56, bottom: 72 });

  const elegido = options.find((opt) => opt.value === value);
  const filtro = textoBusqueda(consulta);
  const visibles = filtro
    ? options.filter((opt) => textoBusqueda(opt.label).includes(filtro))
    : options;

  function cerrar() {
    setAbierto(false);
    setConsulta("");
    setActivo(0);
  }

  function elegir(opt: SelectOption) {
    onChange(opt.value);
    cerrar();
  }

  function abrir() {
    if (disabled || options.length === 0) return;
    setActivo(0);
    setAbierto(true);
  }

  function alTecladoFiltro(e: ReactKeyboardEvent<HTMLInputElement>) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (visibles.length === 0) return;
      setActivo((i) => Math.min(i + 1, visibles.length - 1));
      return;
    }
    if (e.key === "ArrowUp") {
      e.preventDefault();
      if (visibles.length === 0) return;
      setActivo((i) => Math.max(i - 1, 0));
      return;
    }
    if (e.key === "Enter") {
      e.preventDefault();
      const opt = visibles[activo] ?? visibles[0];
      if (opt) elegir(opt);
      return;
    }
    if (e.key === "Escape") {
      e.preventDefault();
      cerrar();
    }
  }

  useEffect(() => {
    setMontado(true);
  }, []);

  useEffect(() => {
    setActivo(0);
  }, [consulta]);

  useEffect(() => {
    if (!abierto) return;

    const medir = () => {
      const cab = document.querySelector("header.sticky");
      const menu = document.querySelector("nav.fixed.bottom-0");
      const top =
        cab instanceof HTMLElement
          ? Math.max(56, Math.ceil(cab.getBoundingClientRect().bottom))
          : 56;
      const bottom =
        menu instanceof HTMLElement
          ? Math.max(
              64,
              Math.ceil(window.innerHeight - menu.getBoundingClientRect().top)
            )
          : 72;
      setHueco({ top, bottom });
    };
    medir();
    window.addEventListener("resize", medir);

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") cerrar();
    }
    document.addEventListener("keydown", onKey);

    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", medir);
    };
  }, [abierto]);

  const panel =
    montado && abierto
      ? createPortal(
          <div
            className="fixed inset-x-0 z-[100] flex flex-col bg-white shadow-xl"
            style={{ top: hueco.top, bottom: hueco.bottom }}
            role="dialog"
            aria-modal="true"
            aria-labelledby={tituloId}
          >
            <div className="shrink-0 border-b border-zinc-200 bg-white px-4 pt-3 pb-3 lg:px-10 xl:px-16">
              <div className="mb-2 flex items-center justify-between gap-3">
                <p
                  id={tituloId}
                  className="text-base font-bold text-zinc-900"
                >
                  {label}
                </p>
                <button
                  type="button"
                  onClick={cerrar}
                  className="rounded-lg bg-zinc-100 px-3 py-1.5 text-sm font-semibold text-zinc-800 hover:bg-zinc-200"
                >
                  Cerrar
                </button>
              </div>
              <input
                autoFocus
                type="text"
                value={consulta}
                placeholder="Escribe para filtrar…"
                className="w-full min-h-11 rounded-xl border border-zinc-300 bg-white px-3 py-2 text-base text-emerald-800 placeholder:text-zinc-700 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-200"
                onChange={(e) => setConsulta(e.target.value)}
                onKeyDown={alTecladoFiltro}
              />
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-2 py-1">
              <div className="mx-auto w-full lg:px-8 xl:px-14">
                {visibles.length === 0 ? (
                  <p className="px-3 py-4 text-sm text-zinc-500">
                    Sin coincidencias
                  </p>
                ) : (
                  visibles.map((opt, indice) => {
                    const tituloGrupo =
                      opt.group && visibles[indice - 1]?.group !== opt.group
                        ? opt.group
                        : "";
                    const marcado = opt.value === value;
                    const resaltado = indice === activo;
                    return (
                      <div key={`${opt.group ?? ""}-${opt.value || opt.label}`}>
                        {tituloGrupo ? (
                          <p className="px-3 pt-3 pb-1 text-xs font-semibold text-zinc-500">
                            {tituloGrupo}
                          </p>
                        ) : null}
                        <button
                          type="button"
                          className={[
                            "block w-full px-3 py-2.5 text-left text-base text-zinc-900",
                            opt.bajoCapital ? "pl-6" : "",
                            opt.negrita ? "font-bold" : "",
                            marcado || resaltado
                              ? "bg-zinc-100 font-medium"
                              : "hover:bg-zinc-50",
                          ].join(" ")}
                          onClick={() => elegir(opt)}
                        >
                          {opt.label}
                        </button>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>,
          document.body
        )
      : null;

  return (
    <div className="block space-y-1.5">
      <p className="text-sm font-medium text-zinc-800">{label}</p>
      <button
        type="button"
        disabled={disabled}
        onClick={abrir}
        className={[
          "flex w-full min-h-11 items-center justify-between rounded-xl border border-zinc-200 bg-white px-3 py-2 text-left text-base",
          disabled
            ? "cursor-not-allowed bg-zinc-50 text-zinc-500"
            : elegido
              ? "text-emerald-800"
              : "text-zinc-700",
        ].join(" ")}
      >
        <span>{elegido?.label ?? placeholder}</span>
        <span aria-hidden className="text-zinc-500">
          ▾
        </span>
      </button>
      {panel}
    </div>
  );
}
