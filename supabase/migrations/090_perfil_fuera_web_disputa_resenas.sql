-- 090: Cerrar agujeros de perfil, fuera_web, disputa y reseñas.
-- Supabase → SQL Editor → pega TODO → Run.

-- ---------------------------------------------------------------------------
-- 1) Perfil: nadie se pone la nota a mano.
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
  THEN
    RAISE EXCEPTION 'No está permitido cambiar saldo, nota ni datos de pago del perfil';
  END IF;

  RETURN NEW;
END;
$$;

-- ---------------------------------------------------------------------------
-- 2) Reservas: fuera_web_* solo el servidor / RPC.
--    (Se añade al trigger de cobro ya existente.)
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.reservas_proteger_cobro()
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
  THEN
    IF auth.uid() IS DISTINCT FROM OLD.transportista_id
       OR OLD.estado IS DISTINCT FROM 'confirmada'
       OR COALESCE(NEW.precio_total, 0) > COALESCE(OLD.precio_total, 0)
       OR COALESCE(NEW.precio_neto, 0) > COALESCE(OLD.precio_neto, 0)
    THEN
      RAISE EXCEPTION 'No está permitido subir o cambiar el precio así';
    END IF;
  END IF;

  IF NEW.estado IS DISTINCT FROM OLD.estado THEN
    IF auth.uid() = OLD.cliente_id AND auth.uid() IS DISTINCT FROM OLD.transportista_id THEN
      IF NOT (OLD.estado = 'pendiente_pago' AND NEW.estado = 'cancelado') THEN
        RAISE EXCEPTION 'No está permitido ese cambio de estado de la reserva';
      END IF;
    ELSIF auth.uid() = OLD.transportista_id THEN
      IF OLD.estado = 'confirmada' AND NEW.estado = 'en_transito' THEN
        NULL;
      ELSIF OLD.estado IN ('confirmada', 'en_transito') AND NEW.estado = 'entregado' THEN
        IF NEW.plazo_reclamacion_hasta IS NULL
           OR NEW.plazo_reclamacion_hasta < (NOW() + interval '1 hour') THEN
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
     AND NEW.plazo_reclamacion_hasta IS NOT NULL
     AND NEW.plazo_reclamacion_hasta < (NOW() + interval '1 hour')
     AND NOT (OLD.estado IN ('confirmada', 'en_transito') AND NEW.estado = 'entregado')
  THEN
    RAISE EXCEPTION 'No está permitido acortar el plazo de reclamación';
  END IF;

  RETURN NEW;
END;
$$;

-- ---------------------------------------------------------------------------
-- 3) Disputa: solo si ya hay fila en disputas (abre el formulario, no un RPC suelto).
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.marcar_reserva_en_disputa(p_reserva_id uuid)
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_role text := coalesce(auth.role(), '');
  v_r public.reservas%ROWTYPE;
BEGIN
  SELECT * INTO v_r FROM public.reservas WHERE id = p_reserva_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'reserva no encontrada';
  END IF;

  IF v_role IN ('service_role', 'postgres') THEN
    NULL;
  ELSIF v_uid IS NOT NULL
    AND (v_uid = v_r.cliente_id OR v_uid = v_r.transportista_id) THEN
    IF NOT EXISTS (
      SELECT 1
      FROM public.disputas d
      WHERE d.reserva_id = p_reserva_id
        AND d.abierta_por = v_uid
    ) THEN
      RAISE EXCEPTION 'Abre la disputa desde el formulario de la reserva.';
    END IF;
  ELSE
    RAISE EXCEPTION 'no autorizado';
  END IF;

  UPDATE public.reservas
  SET estado = 'disputa'
  WHERE id = p_reserva_id;

  UPDATE public.transacciones
  SET estado_escrow = 'disputa'
  WHERE reserva_id = p_reserva_id
    AND tipo = 'cobro_viaje'
    AND estado_escrow = 'retenido';

  RETURN 'disputa';
END;
$$;

REVOKE ALL ON FUNCTION public.marcar_reserva_en_disputa(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.marcar_reserva_en_disputa(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.marcar_reserva_en_disputa(uuid) TO service_role;

-- ---------------------------------------------------------------------------
-- 4) Reseñas: al insertar siempre ciegas (is_visible = false).
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.resenas_forzar_ciegas()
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
  NEW.is_visible := false;
  NEW.visible_en := NULL;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS resenas_forzar_ciegas ON public.resenas;
CREATE TRIGGER resenas_forzar_ciegas
  BEFORE INSERT ON public.resenas
  FOR EACH ROW
  EXECUTE FUNCTION public.resenas_forzar_ciegas();

REVOKE ALL ON FUNCTION public.resenas_forzar_ciegas() FROM PUBLIC;

-- ---------------------------------------------------------------------------
-- 5) Transacciones: el cliente no toca metadata (crédito consumed, etc.).
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.transacciones_proteger_escrow()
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

  IF NEW.user_id IS DISTINCT FROM OLD.user_id
     OR NEW.monto IS DISTINCT FROM OLD.monto
     OR NEW.estado_escrow IS DISTINCT FROM OLD.estado_escrow
     OR NEW.tipo IS DISTINCT FROM OLD.tipo
     OR NEW.stripe_payment_intent_id IS DISTINCT FROM OLD.stripe_payment_intent_id
     OR NEW.reserva_id IS DISTINCT FROM OLD.reserva_id
     OR NEW.metadata IS DISTINCT FROM OLD.metadata
  THEN
    RAISE EXCEPTION 'No está permitido cambiar el cobro, el escrow o los metadatos';
  END IF;

  RETURN NEW;
END;
$$;

NOTIFY pgrst, 'reload schema';
