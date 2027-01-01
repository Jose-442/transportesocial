-- 109: Bono en euros por cuenta validada.
-- Pasajero: descuento para el siguiente viaje. Conductor: ingreso sin comisión.
-- No toca el saldo de cobros de los viajes.
-- Supabase → SQL Editor → pega TODO este archivo → Run.

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS bono_descuento_eur NUMERIC(10, 2) NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS bono_conductor_eur NUMERIC(10, 2) NOT NULL DEFAULT 0;

ALTER TABLE public.reservas
  ADD COLUMN IF NOT EXISTS descuento_bono NUMERIC(10, 2) NOT NULL DEFAULT 0;

ALTER TABLE public.bonos_energeticos
  ADD COLUMN IF NOT EXISTS bono_eur NUMERIC(10, 2) NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS acreditado_en TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS conductor_pagado_en TIMESTAMPTZ;

COMMENT ON COLUMN public.profiles.bono_descuento_eur IS
  'Descuento de bono del pasajero, para su siguiente viaje. No es dinero en efectivo.';
COMMENT ON COLUMN public.profiles.bono_conductor_eur IS
  'Bono del conductor pendiente de ingreso. Sin comisión de la web.';
COMMENT ON COLUMN public.reservas.descuento_bono IS
  'Euros de bono descontados en este pago. Si el pago no se completa, vuelven al saldo.';
COMMENT ON COLUMN public.bonos_energeticos.bono_eur IS
  'Euros de esta cuenta validada. 0 si el viaje no cumple las normas del bono en euros.';

CREATE OR REPLACE FUNCTION public.provincia_de_etiqueta(p_etiqueta text)
RETURNS text
LANGUAGE plpgsql
IMMUTABLE
AS $$
DECLARE
  v text := trim(coalesce(p_etiqueta, ''));
  v_prov text;
BEGIN
  IF v ~ '\([^)]+\)\s*$' THEN
    v_prov := trim(substring(v from '\(([^)]+)\)\s*$'));
    RETURN NULLIF(v_prov, '');
  END IF;
  RETURN NULL;
END;
$$;

CREATE OR REPLACE FUNCTION public.euros_bono_cuenta(
  p_km numeric,
  p_vehiculo text,
  p_origen text,
  p_destino text
)
RETURNS numeric
LANGUAGE plpgsql
IMMUTABLE
AS $$
DECLARE
  v_salida text := public.provincia_de_etiqueta(p_origen);
  v_llegada text := public.provincia_de_etiqueta(p_destino);
BEGIN
  IF p_km IS NULL OR p_km < 150 THEN
    RETURN 0;
  END IF;
  IF coalesce(p_vehiculo, '') NOT IN ('coche', 'monovolumen') THEN
    RETURN 0;
  END IF;
  IF v_salida IS NULL OR v_llegada IS NULL THEN
    RETURN 0;
  END IF;
  IF v_salida IN ('Portugal', 'Francia') OR v_llegada IN ('Portugal', 'Francia') THEN
    RETURN 0;
  END IF;
  IF v_salida = v_llegada THEN
    RETURN 0;
  END IF;
  IF p_km < 300 THEN
    RETURN 3;
  END IF;
  IF p_km < 500 THEN
    RETURN 5;
  END IF;
  RETURN 8;
END;
$$;

CREATE OR REPLACE FUNCTION public.acreditar_bono_validado(p_bono_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_bono public.bonos_energeticos%ROWTYPE;
  v_eur numeric;
BEGIN
  SELECT * INTO v_bono
  FROM public.bonos_energeticos
  WHERE id = p_bono_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RETURN;
  END IF;
  IF v_bono.estado <> 'validado' OR v_bono.acreditado_en IS NOT NULL THEN
    RETURN;
  END IF;

  v_eur := public.euros_bono_cuenta(
    v_bono.km,
    v_bono.vehiculo_tipo,
    v_bono.origen,
    v_bono.destino
  );

  UPDATE public.bonos_energeticos
  SET bono_eur = v_eur,
      acreditado_en = NOW(),
      updated_at = NOW()
  WHERE id = v_bono.id
    AND acreditado_en IS NULL;

  IF NOT FOUND OR v_eur <= 0 THEN
    RETURN;
  END IF;

  UPDATE public.profiles
  SET bono_descuento_eur = round((coalesce(bono_descuento_eur, 0) + v_eur)::numeric, 2),
      updated_at = NOW()
  WHERE id = v_bono.cliente_id;

  UPDATE public.profiles
  SET bono_conductor_eur = round((coalesce(bono_conductor_eur, 0) + v_eur)::numeric, 2),
      updated_at = NOW()
  WHERE id = v_bono.transportista_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.intentar_validar_bono(p_reserva_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_bono public.bonos_energeticos%ROWTYPE;
  v_reserva public.reservas%ROWTYPE;
  v_confirmaciones integer;
BEGIN
  IF p_reserva_id IS NULL THEN
    RETURN;
  END IF;

  SELECT * INTO v_bono
  FROM public.bonos_energeticos
  WHERE reserva_id = p_reserva_id;

  IF NOT FOUND THEN
    RETURN;
  END IF;

  IF v_bono.estado IN ('validado', 'pagado', 'rechazado') THEN
    IF v_bono.estado = 'validado' THEN
      PERFORM public.acreditar_bono_validado(v_bono.id);
    END IF;
    RETURN;
  END IF;

  IF v_bono.km IS NULL OR v_bono.km <= 0 OR v_bono.kwh IS NULL THEN
    RETURN;
  END IF;

  SELECT * INTO v_reserva
  FROM public.reservas
  WHERE id = p_reserva_id;

  IF NOT FOUND THEN
    RETURN;
  END IF;

  IF v_reserva.estado = 'cancelado' THEN
    UPDATE public.bonos_energeticos
    SET estado = 'rechazado',
        rechazado_motivo = 'viaje_cancelado',
        updated_at = NOW()
    WHERE id = v_bono.id
      AND estado = 'pendiente';
    RETURN;
  END IF;

  IF v_reserva.estado NOT IN ('entregado', 'liberado') THEN
    RETURN;
  END IF;

  IF EXISTS (
    SELECT 1
    FROM public.disputas d
    WHERE d.reserva_id = p_reserva_id
      AND d.estado = 'abierta'
  ) THEN
    RETURN;
  END IF;

  SELECT count(*) INTO v_confirmaciones
  FROM public.bonos_confirmaciones c
  WHERE c.bono_id = v_bono.id
    AND (
      (c.user_id = v_bono.cliente_id AND c.momento IN ('salida', 'llegada'))
      OR (c.user_id = v_bono.transportista_id AND c.momento IN ('salida', 'llegada'))
    );

  IF v_confirmaciones < 4 THEN
    RETURN;
  END IF;

  UPDATE public.bonos_energeticos
  SET estado = 'validado',
      validado_en = NOW(),
      rechazado_motivo = NULL,
      updated_at = NOW()
  WHERE id = v_bono.id
    AND estado = 'pendiente';

  PERFORM public.acreditar_bono_validado(v_bono.id);
END;
$$;

REVOKE ALL ON FUNCTION public.acreditar_bono_validado(uuid) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.acreditar_bono_validado(uuid) FROM anon;
REVOKE ALL ON FUNCTION public.acreditar_bono_validado(uuid) FROM authenticated;
GRANT EXECUTE ON FUNCTION public.acreditar_bono_validado(uuid) TO service_role;

REVOKE ALL ON FUNCTION public.intentar_validar_bono(uuid) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.intentar_validar_bono(uuid) FROM anon;
REVOKE ALL ON FUNCTION public.intentar_validar_bono(uuid) FROM authenticated;
GRANT EXECUTE ON FUNCTION public.intentar_validar_bono(uuid) TO service_role;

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
     OR NEW.bono_descuento_eur IS DISTINCT FROM OLD.bono_descuento_eur
     OR NEW.bono_conductor_eur IS DISTINCT FROM OLD.bono_conductor_eur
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
     OR NEW.descuento_bono IS DISTINCT FROM OLD.descuento_bono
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

-- Si algún viaje ya estaba validado antes de este SQL, se acredita ahora.
DO $$
DECLARE
  v_id uuid;
BEGIN
  FOR v_id IN
    SELECT id
    FROM public.bonos_energeticos
    WHERE estado = 'validado'
      AND acreditado_en IS NULL
  LOOP
    PERFORM public.acreditar_bono_validado(v_id);
  END LOOP;
END;
$$;

NOTIFY pgrst, 'reload schema';
