-- Moto y bicicleta. La bici no pide matrícula ni ficha de coche.
-- No se puede cambiar el vehículo si hay un viaje activo o reservado.
-- Supabase → SQL Editor → pega TODO este archivo → Run.

ALTER TABLE public.profiles
  DROP CONSTRAINT IF EXISTS profiles_vehiculo_tipo_check;

ALTER TABLE public.profiles
  ADD CONSTRAINT profiles_vehiculo_tipo_check
  CHECK (
    vehiculo_tipo IS NULL
    OR vehiculo_tipo IN (
      'coche',
      'monovolumen',
      'furgoneta_pequena',
      'furgon_grande',
      'camion_mediano',
      'trailer',
      'pickup',
      'remolque_abierto',
      'moto',
      'bici'
    )
  );

CREATE OR REPLACE FUNCTION public.profiles_bloquear_cambio_vehiculo()
RETURNS trigger
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public
AS $$
DECLARE
  v_role text := coalesce(auth.role(), '');
BEGIN
  IF v_role = 'service_role'
     OR current_user IN ('postgres', 'supabase_admin', 'supabase_admin_user', 'service_role') THEN
    RETURN NEW;
  END IF;

  IF OLD.vehiculo_tipo IS NULL
     AND OLD.vehiculo_marca IS NULL
     AND OLD.vehiculo_matricula IS NULL THEN
    RETURN NEW;
  END IF;

  IF NEW.vehiculo_tipo IS NOT DISTINCT FROM OLD.vehiculo_tipo
     AND NEW.vehiculo_marca IS NOT DISTINCT FROM OLD.vehiculo_marca
     AND NEW.vehiculo_modelo IS NOT DISTINCT FROM OLD.vehiculo_modelo
     AND NEW.vehiculo_anio IS NOT DISTINCT FROM OLD.vehiculo_anio
     AND NEW.distintivo_ambiental IS NOT DISTINCT FROM OLD.distintivo_ambiental
     AND NEW.vehiculo_matricula IS NOT DISTINCT FROM OLD.vehiculo_matricula THEN
    RETURN NEW;
  END IF;

  IF EXISTS (
    SELECT 1
    FROM public.rutas_conductores r
    WHERE r.user_id = OLD.id
      AND r.estado IN ('activa', 'reservada')
  ) THEN
    RAISE EXCEPTION 'No puedes cambiar el vehículo mientras tengas un viaje publicado con plazas o bultos.';
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS profiles_bloquear_cambio_vehiculo ON public.profiles;
CREATE TRIGGER profiles_bloquear_cambio_vehiculo
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.profiles_bloquear_cambio_vehiculo();

REVOKE ALL ON FUNCTION public.profiles_bloquear_cambio_vehiculo() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.profiles_bloquear_cambio_vehiculo() TO authenticated;
GRANT EXECUTE ON FUNCTION public.profiles_bloquear_cambio_vehiculo() TO service_role;
