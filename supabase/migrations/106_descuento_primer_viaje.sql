-- Descuento del primer viaje pagado.
-- Supabase → SQL Editor → pega TODO este archivo → Run.

ALTER TABLE public.reservas
  ADD COLUMN IF NOT EXISTS descuento_primer_viaje numeric(10,2) NOT NULL DEFAULT 0;

CREATE TABLE IF NOT EXISTS public.descuentos_primer_viaje (
  cliente_id uuid PRIMARY KEY REFERENCES public.profiles (id) ON DELETE CASCADE,
  documento text,
  telefono text,
  reserva_ids uuid[] NOT NULL,
  creado_en timestamptz NOT NULL DEFAULT now(),
  pagado_en timestamptz
);

CREATE UNIQUE INDEX IF NOT EXISTS descuentos_primer_viaje_documento_uidx
  ON public.descuentos_primer_viaje (documento)
  WHERE documento IS NOT NULL;

CREATE UNIQUE INDEX IF NOT EXISTS descuentos_primer_viaje_telefono_uidx
  ON public.descuentos_primer_viaje (telefono)
  WHERE telefono IS NOT NULL;

ALTER TABLE public.descuentos_primer_viaje ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.descuentos_primer_viaje FROM PUBLIC;
REVOKE ALL ON TABLE public.descuentos_primer_viaje FROM anon;
REVOKE ALL ON TABLE public.descuentos_primer_viaje FROM authenticated;
GRANT ALL ON TABLE public.descuentos_primer_viaje TO service_role;
