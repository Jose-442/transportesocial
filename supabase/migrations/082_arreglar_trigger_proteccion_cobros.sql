-- 082: El trigger 080 no protegía de verdad: al ser SECURITY DEFINER,
-- current_user era siempre postgres y dejaba pasar todo.
-- Ahora el trigger corre como quien escribe; solo el servidor (RPC postgres
-- o service_role) se salta las reglas.
-- Supabase → SQL Editor → pega TODO → Run.

CREATE OR REPLACE FUNCTION public.reservas_proteger_cobro()
RETURNS trigger
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public
AS $$
DECLARE
  v_role text := coalesce(auth.role(), '');
BEGIN
  -- Servidor: service_role (admin) o dueño postgres vía RPC SECURITY DEFINER.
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
  THEN
    RAISE EXCEPTION 'No está permitido cambiar saldo ni datos de pago del perfil';
  END IF;

  RETURN NEW;
END;
$$;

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
  THEN
    RAISE EXCEPTION 'No está permitido cambiar el cobro o el escrow';
  END IF;

  RETURN NEW;
END;
$$;
