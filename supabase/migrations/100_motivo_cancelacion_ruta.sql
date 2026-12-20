-- Motivo de Cancelado en anuncios de viaje (solo 2 casos).
-- Pegar en Supabase SQL y Run.

ALTER TABLE public.rutas_conductores
  ADD COLUMN IF NOT EXISTS motivo_cancelacion text;

COMMENT ON COLUMN public.rutas_conductores.motivo_cancelacion IS
  'conductor = el conductor quitó el anuncio; cuenta_eliminada = se borró la cuenta. Solo si estado = cancelada.';

ALTER TABLE public.rutas_conductores
  DROP CONSTRAINT IF EXISTS rutas_motivo_cancelacion_ok;

ALTER TABLE public.rutas_conductores
  ADD CONSTRAINT rutas_motivo_cancelacion_ok
  CHECK (
    motivo_cancelacion IS NULL
    OR motivo_cancelacion IN ('conductor', 'cuenta_eliminada')
  );

-- Rellenar los cancelados que ya existen.
UPDATE public.rutas_conductores r
SET motivo_cancelacion = CASE
  WHEN EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = r.user_id)
    THEN 'conductor'
  ELSE 'cuenta_eliminada'
END
WHERE r.estado = 'cancelada'
  AND r.motivo_cancelacion IS NULL;
