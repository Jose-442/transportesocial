-- 080: Proteger cobros y saldo (no se puede falsear el pago desde el navegador).
-- Supabase → SQL Editor → New query → pega TODO este archivo → Run.
-- Luego en Vercel espera el deploy del código (confirmar_pago solo con service_role).

-- ---------------------------------------------------------------------------
-- 1) confirmar_pago_viaje: solo el servidor (service_role), no cualquier usuario.
-- ---------------------------------------------------------------------------
REVOKE ALL ON FUNCTION public.confirmar_pago_viaje(uuid[], text, integer) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.confirmar_pago_viaje(uuid[], text, integer) FROM authenticated;
REVOKE ALL ON FUNCTION public.confirmar_pago_viaje(uuid[], text, integer) FROM anon;
GRANT EXECUTE ON FUNCTION public.confirmar_pago_viaje(uuid[], text, integer) TO service_role;

-- ---------------------------------------------------------------------------
-- 2) Reservas: el usuario no puede marcar pagado, cambiar dueños ni trucar precios.
--    Siguen permitidos los cambios normales de la web (cancelar sin pagar,
--    conductor en camino / entregado, rebaja a la baja).
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.reservas_proteger_cobro()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_role text := coalesce(auth.role(), '');
BEGIN
  IF v_role IN ('service_role', 'postgres')
     OR current_user IN ('postgres', 'supabase_admin', 'supabase_admin_user') THEN
    RETURN NEW;
  END IF;

  -- Dueños y campos de cobro: solo el servidor / RPC.
  IF NEW.cliente_id IS DISTINCT FROM OLD.cliente_id
     OR NEW.transportista_id IS DISTINCT FROM OLD.transportista_id
     OR NEW.pagada_en IS DISTINCT FROM OLD.pagada_en
     OR NEW.aceptada_en IS DISTINCT FROM OLD.aceptada_en
     OR NEW.expira_aprobacion_en IS DISTINCT FROM OLD.expira_aprobacion_en
  THEN
    RAISE EXCEPTION 'No está permitido cambiar dueños o datos de cobro de la reserva';
  END IF;

  -- Precios: solo rebaja del conductor (bajada) en reserva confirmada.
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
    -- Cliente: solo anular si aún no ha pagado.
    IF auth.uid() = OLD.cliente_id AND auth.uid() IS DISTINCT FROM OLD.transportista_id THEN
      IF NOT (OLD.estado = 'pendiente_pago' AND NEW.estado = 'cancelado') THEN
        RAISE EXCEPTION 'No está permitido ese cambio de estado de la reserva';
      END IF;
    -- Conductor: en camino o entregado (con plazo de reclamación de verdad).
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

  -- Nadie (salvo servidor) puede poner el plazo de reclamación en el pasado.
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

DROP TRIGGER IF EXISTS reservas_proteger_cobro ON public.reservas;
CREATE TRIGGER reservas_proteger_cobro
  BEFORE UPDATE ON public.reservas
  FOR EACH ROW
  EXECUTE FUNCTION public.reservas_proteger_cobro();

REVOKE ALL ON FUNCTION public.reservas_proteger_cobro() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.reservas_proteger_cobro() TO authenticated;
GRANT EXECUTE ON FUNCTION public.reservas_proteger_cobro() TO service_role;

-- ---------------------------------------------------------------------------
-- 3) Perfil: nadie se pone saldo ni Stripe a sí mismo.
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.profiles_proteger_saldo()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_role text := coalesce(auth.role(), '');
BEGIN
  IF v_role IN ('service_role', 'postgres')
     OR current_user IN ('postgres', 'supabase_admin', 'supabase_admin_user') THEN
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

DROP TRIGGER IF EXISTS profiles_proteger_saldo ON public.profiles;
CREATE TRIGGER profiles_proteger_saldo
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.profiles_proteger_saldo();

REVOKE ALL ON FUNCTION public.profiles_proteger_saldo() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.profiles_proteger_saldo() TO authenticated;
GRANT EXECUTE ON FUNCTION public.profiles_proteger_saldo() TO service_role;

-- ---------------------------------------------------------------------------
-- 4) Transacciones: el usuario solo puede marcar el crédito de publicación
--    como usado (metadata). No puede tocar monto ni escrow.
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.transacciones_proteger_escrow()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_role text := coalesce(auth.role(), '');
BEGIN
  IF v_role IN ('service_role', 'postgres')
     OR current_user IN ('postgres', 'supabase_admin', 'supabase_admin_user') THEN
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

DROP TRIGGER IF EXISTS transacciones_proteger_escrow ON public.transacciones;
CREATE TRIGGER transacciones_proteger_escrow
  BEFORE UPDATE ON public.transacciones
  FOR EACH ROW
  EXECUTE FUNCTION public.transacciones_proteger_escrow();

REVOKE ALL ON FUNCTION public.transacciones_proteger_escrow() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.transacciones_proteger_escrow() TO authenticated;
GRANT EXECUTE ON FUNCTION public.transacciones_proteger_escrow() TO service_role;
