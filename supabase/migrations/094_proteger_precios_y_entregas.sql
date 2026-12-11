-- 094: Las reglas del dinero viven en la base de datos (no solo en la web).
-- 1) El 18 % no se puede quitar: el precio publicado se recalcula desde el neto.
-- 2) Con reservas en curso no se cambian precio, plazas, fechas ni ciudades.
-- 3) El conductor no puede marcar «en camino» ni «entregado» antes de tiempo.
-- 4) Nadie cambia a mano la fecha ni el precio de una reserva (solo el servidor).
-- 5) Ya no se crean anuncios de «necesito ir» ni propuestas a ellos.
-- 6) Nadie se marca a sí mismo como verificado.
-- Supabase → SQL Editor → pega TODO → Run.

-- ---------------------------------------------------------------------------
-- 1 y 2) Rutas del conductor
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.rutas_proteger_precio()
RETURNS trigger
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public
AS $$
DECLARE
  v_role text := coalesce(auth.role(), '');
  v_publicado numeric;
BEGIN
  IF v_role = 'service_role'
     OR current_user IN ('postgres', 'supabase_admin', 'supabase_admin_user', 'service_role') THEN
    RETURN NEW;
  END IF;

  v_publicado := ROUND(NEW.precio_neto * 1.18, 2);
  IF abs(COALESCE(NEW.precio_publicado, 0) - v_publicado) > 0.011 THEN
    NEW.precio_publicado := v_publicado;
  END IF;

  IF TG_OP = 'INSERT' THEN
    IF NEW.fecha_llegada_prevista < NOW() - interval '10 minutes' THEN
      RAISE EXCEPTION 'Elige una fecha y hora que aún no hayan pasado.';
    END IF;
    RETURN NEW;
  END IF;

  IF (NEW.precio_neto IS DISTINCT FROM OLD.precio_neto
      OR NEW.precio_publicado IS DISTINCT FROM OLD.precio_publicado
      OR NEW.fecha_salida IS DISTINCT FROM OLD.fecha_salida
      OR NEW.fecha_llegada_prevista IS DISTINCT FROM OLD.fecha_llegada_prevista
      OR NEW.origen IS DISTINCT FROM OLD.origen
      OR NEW.destino IS DISTINCT FROM OLD.destino
      OR NEW.user_id IS DISTINCT FROM OLD.user_id)
     AND EXISTS (
       SELECT 1 FROM public.reservas r
       WHERE r.ruta_conductor_id = OLD.id
         AND r.estado IN (
           'pendiente_pago', 'pendiente_aprobacion', 'confirmada',
           'pagado_escrow', 'en_transito', 'entregado', 'disputa'
         )
     )
  THEN
    RAISE EXCEPTION 'No se puede cambiar: ya hay una reserva o propuesta en curso.';
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS rutas_proteger_precio ON public.rutas_conductores;
CREATE TRIGGER rutas_proteger_precio
  BEFORE INSERT OR UPDATE ON public.rutas_conductores
  FOR EACH ROW
  EXECUTE FUNCTION public.rutas_proteger_precio();

REVOKE ALL ON FUNCTION public.rutas_proteger_precio() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.rutas_proteger_precio() TO authenticated;
GRANT EXECUTE ON FUNCTION public.rutas_proteger_precio() TO service_role;

-- Plazas / capacidad de la ruta
CREATE OR REPLACE FUNCTION public.ofertas_capacidad_proteger()
RETURNS trigger
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public
AS $$
DECLARE
  v_role text := coalesce(auth.role(), '');
  v_publicado numeric;
  v_en_curso boolean;
BEGIN
  IF v_role = 'service_role'
     OR current_user IN ('postgres', 'supabase_admin', 'supabase_admin_user', 'service_role') THEN
    IF TG_OP = 'DELETE' THEN RETURN OLD; END IF;
    RETURN NEW;
  END IF;

  IF TG_OP <> 'INSERT' THEN
    SELECT EXISTS (
      SELECT 1 FROM public.reservas r
      WHERE r.oferta_capacidad_id = OLD.id
        AND r.estado IN (
          'pendiente_pago', 'pendiente_aprobacion', 'confirmada',
          'pagado_escrow', 'en_transito', 'entregado', 'disputa'
        )
    ) INTO v_en_curso;
  END IF;

  IF TG_OP = 'DELETE' THEN
    IF v_en_curso OR OLD.plazas_ocupadas > 0 THEN
      RAISE EXCEPTION 'No se puede quitar: ya hay una reserva en curso.';
    END IF;
    RETURN OLD;
  END IF;

  v_publicado := ROUND(NEW.precio_neto * 1.18, 2);
  IF abs(COALESCE(NEW.precio_publicado, 0) - v_publicado) > 0.011 THEN
    NEW.precio_publicado := v_publicado;
  END IF;

  IF TG_OP = 'INSERT' THEN
    NEW.plazas_ocupadas := 0;
    RETURN NEW;
  END IF;

  IF NEW.plazas_ocupadas IS DISTINCT FROM OLD.plazas_ocupadas THEN
    RAISE EXCEPTION 'Las plazas ocupadas las cuenta la web, no se cambian a mano.';
  END IF;

  IF (NEW.precio_neto IS DISTINCT FROM OLD.precio_neto
      OR NEW.precio_publicado IS DISTINCT FROM OLD.precio_publicado
      OR NEW.plazas_totales IS DISTINCT FROM OLD.plazas_totales
      OR NEW.tipo IS DISTINCT FROM OLD.tipo
      OR NEW.ruta_conductor_id IS DISTINCT FROM OLD.ruta_conductor_id)
     AND (v_en_curso OR OLD.plazas_ocupadas > 0)
  THEN
    RAISE EXCEPTION 'No se puede cambiar: ya hay una reserva en curso.';
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS ofertas_capacidad_proteger ON public.ofertas_capacidad;
CREATE TRIGGER ofertas_capacidad_proteger
  BEFORE INSERT OR UPDATE OR DELETE ON public.ofertas_capacidad
  FOR EACH ROW
  EXECUTE FUNCTION public.ofertas_capacidad_proteger();

REVOKE ALL ON FUNCTION public.ofertas_capacidad_proteger() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.ofertas_capacidad_proteger() TO authenticated;
GRANT EXECUTE ON FUNCTION public.ofertas_capacidad_proteger() TO service_role;

-- ---------------------------------------------------------------------------
-- 3 y 4) Reservas: misma protección que en 090 y además:
--   precio y fecha solo el servidor; «en camino» como pronto 12 h antes de la
--   salida; «entregado» solo después de la salida y con 8 h para reclamar.
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.reservas_proteger_cobro()
RETURNS trigger
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public
AS $$
DECLARE
  v_role text := coalesce(auth.role(), '');
  v_salida timestamptz;
BEGIN
  IF v_role = 'service_role'
     OR current_user IN ('postgres', 'supabase_admin', 'supabase_admin_user', 'service_role') THEN
    RETURN NEW;
  END IF;

  IF NEW.cliente_id IS DISTINCT FROM OLD.cliente_id
     OR NEW.transportista_id IS DISTINCT FROM OLD.transportista_id
     OR NEW.pagada_en IS DISTINCT FROM OLD.pagada_en
     OR NEW.aceptada_en IS DISTINCT FROM OLD.aceptada_en
     OR NEW.expira_aprobacion_en IS DISTINCT FROM OLD.expira_aprobacion_en
  THEN
    RAISE EXCEPTION 'No está permitido cambiar dueños o datos de cobro de la reserva';
  END IF;

  IF NEW.cantidad IS DISTINCT FROM OLD.cantidad
     OR NEW.tipo IS DISTINCT FROM OLD.tipo
     OR NEW.ruta_conductor_id IS DISTINCT FROM OLD.ruta_conductor_id
     OR NEW.oferta_capacidad_id IS DISTINCT FROM OLD.oferta_capacidad_id
     OR NEW.oferta_precio_id IS DISTINCT FROM OLD.oferta_precio_id
     OR NEW.anuncio_bulto_id IS DISTINCT FROM OLD.anuncio_bulto_id
  THEN
    RAISE EXCEPTION 'No está permitido cambiar plazas, tipo o viaje de la reserva';
  END IF;

  IF NEW.fuera_web_revision_en IS DISTINCT FROM OLD.fuera_web_revision_en
     OR NEW.fuera_web_ok_en IS DISTINCT FROM OLD.fuera_web_ok_en
  THEN
    RAISE EXCEPTION 'No está permitido cambiar la revisión fuera de la web';
  END IF;

  IF NEW.precio_total IS DISTINCT FROM OLD.precio_total
     OR NEW.precio_neto IS DISTINCT FROM OLD.precio_neto
     OR NEW.comision_plataforma IS DISTINCT FROM OLD.comision_plataforma
     OR NEW.fecha_llegada_prevista IS DISTINCT FROM OLD.fecha_llegada_prevista
  THEN
    RAISE EXCEPTION 'No está permitido cambiar el precio ni la fecha de la reserva';
  END IF;

  IF NEW.estado IS DISTINCT FROM OLD.estado THEN
    IF auth.uid() = OLD.cliente_id AND auth.uid() IS DISTINCT FROM OLD.transportista_id THEN
      IF NOT (OLD.estado = 'pendiente_pago' AND NEW.estado = 'cancelado') THEN
        RAISE EXCEPTION 'No está permitido ese cambio de estado de la reserva';
      END IF;
    ELSIF auth.uid() = OLD.transportista_id THEN
      SELECT rc.fecha_llegada_prevista INTO v_salida
      FROM public.rutas_conductores rc
      WHERE rc.id = OLD.ruta_conductor_id;
      v_salida := COALESCE(v_salida, OLD.fecha_llegada_prevista);

      IF OLD.estado = 'confirmada' AND NEW.estado = 'en_transito' THEN
        IF v_salida IS NOT NULL AND NOW() < v_salida - interval '12 hours' THEN
          RAISE EXCEPTION 'Todavía no puedes marcar que vas de camino: falta mucho para la salida.';
        END IF;
      ELSIF OLD.estado IN ('confirmada', 'en_transito') AND NEW.estado = 'entregado' THEN
        IF v_salida IS NOT NULL AND NOW() < v_salida THEN
          RAISE EXCEPTION 'Todavía no puedes marcarlo como entregado: el viaje no ha salido.';
        END IF;
        IF NEW.plazo_reclamacion_hasta IS NULL
           OR NEW.plazo_reclamacion_hasta < (NOW() + interval '8 hours') THEN
          NEW.plazo_reclamacion_hasta := NOW() + interval '8 hours';
        END IF;
      ELSE
        RAISE EXCEPTION 'No está permitido ese cambio de estado de la reserva';
      END IF;
    ELSE
      RAISE EXCEPTION 'No está permitido cambiar el estado de la reserva';
    END IF;
  END IF;

  IF NEW.plazo_reclamacion_hasta IS DISTINCT FROM OLD.plazo_reclamacion_hasta
     AND NOT (OLD.estado IN ('confirmada', 'en_transito') AND NEW.estado = 'entregado')
  THEN
    RAISE EXCEPTION 'No está permitido cambiar el plazo de reclamación';
  END IF;

  RETURN NEW;
END;
$$;

-- ---------------------------------------------------------------------------
-- 5) Ya no se crean anuncios de «necesito ir» ni propuestas a ellos.
-- ---------------------------------------------------------------------------
DROP POLICY IF EXISTS "Usuario crea sus bultos" ON public.anuncios_bultos;
DROP POLICY IF EXISTS "Conductor crea ofertas" ON public.ofertas_precio;

REVOKE EXECUTE ON FUNCTION public.reservar_bulto_oferta_atomica(
  uuid, timestamptz, text, text, integer
) FROM authenticated;

-- ---------------------------------------------------------------------------
-- 6) Perfil: verificado solo lo pone el servidor.
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.profiles_proteger_saldo()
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

  IF NEW.saldo_acumulado IS DISTINCT FROM OLD.saldo_acumulado
     OR NEW.stripe_customer_id IS DISTINCT FROM OLD.stripe_customer_id
     OR NEW.stripe_subscription_id IS DISTINCT FROM OLD.stripe_subscription_id
     OR NEW.stripe_connect_account_id IS DISTINCT FROM OLD.stripe_connect_account_id
     OR NEW.stripe_connect_payouts_enabled IS DISTINCT FROM OLD.stripe_connect_payouts_enabled
     OR NEW.subscription_active IS DISTINCT FROM OLD.subscription_active
     OR NEW.subscription_ends_at IS DISTINCT FROM OLD.subscription_ends_at
     OR NEW.trial_ends_at IS DISTINCT FROM OLD.trial_ends_at
     OR NEW.rating_promedio IS DISTINCT FROM OLD.rating_promedio
     OR NEW.rating_cantidad IS DISTINCT FROM OLD.rating_cantidad
     OR (NEW.phone_verified AND NOT OLD.phone_verified)
     OR (NEW.documento_verificado AND NOT OLD.documento_verificado)
  THEN
    RAISE EXCEPTION 'No está permitido cambiar saldo, nota, verificación ni datos de pago del perfil';
  END IF;

  RETURN NEW;
END;
$$;

NOTIFY pgrst, 'reload schema';
