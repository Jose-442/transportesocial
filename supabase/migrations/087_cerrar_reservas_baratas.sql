-- 087: Cerrar «reservas baratas» y plazas infladas.
-- 1) Nadie crea reservas desde el navegador (solo RPC / servidor).
-- 2) No se puede cambiar cantidad / viaje / oferta a mano.
-- 3) No se pueden bajar precios de una oferta ajena.
-- 4) Aceptar propuesta de bulto: precios SIEMPRE desde la oferta (RPC).
-- Supabase → SQL Editor → pega TODO → Run.

-- ---------------------------------------------------------------------------
-- 1) Quitar INSERT libre en reservas (el cliente ya no puede inventar filas).
--    Las RPC SECURITY DEFINER (083/084/085/087) siguen pudiendo insertar.
-- ---------------------------------------------------------------------------
DROP POLICY IF EXISTS "Crear reserva como cliente" ON public.reservas;

-- ---------------------------------------------------------------------------
-- 2) UPDATE: bloquear cantidad, tipo, viaje y ofertas desde el cliente.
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
-- 3) Ofertas de bulto: nadie cambia precios/desglose desde el navegador.
--    Solo estado (aceptar / rechazar / pendiente).
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.ofertas_precio_proteger()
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

  IF NEW.precio_neto IS DISTINCT FROM OLD.precio_neto
     OR NEW.precio_total IS DISTINCT FROM OLD.precio_total
     OR NEW.desglose IS DISTINCT FROM OLD.desglose
     OR NEW.conductor_id IS DISTINCT FROM OLD.conductor_id
     OR NEW.anuncio_bulto_id IS DISTINCT FROM OLD.anuncio_bulto_id
  THEN
    RAISE EXCEPTION 'No está permitido cambiar el precio o el dueño de la propuesta';
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS ofertas_precio_proteger ON public.ofertas_precio;
CREATE TRIGGER ofertas_precio_proteger
  BEFORE UPDATE ON public.ofertas_precio
  FOR EACH ROW
  EXECUTE FUNCTION public.ofertas_precio_proteger();

REVOKE ALL ON FUNCTION public.ofertas_precio_proteger() FROM PUBLIC;

-- ---------------------------------------------------------------------------
-- 4) RPC: aceptar propuesta de bulto con precios oficiales (atómico).
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.reservar_bulto_oferta_atomica(
  p_oferta_id uuid,
  p_fecha_llegada timestamptz,
  p_bulto_descripcion text DEFAULT NULL,
  p_bulto_medidas text DEFAULT NULL,
  p_cantidad integer DEFAULT 0
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_oferta public.ofertas_precio%ROWTYPE;
  v_bulto public.anuncios_bultos%ROWTYPE;
  v_id uuid;
  v_neto numeric;
  v_total numeric;
  v_comision numeric;
  v_cantidad integer;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'No autenticado';
  END IF;

  SELECT * INTO v_oferta
  FROM public.ofertas_precio
  WHERE id = p_oferta_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Propuesta no encontrada.';
  END IF;

  IF v_oferta.estado IS DISTINCT FROM 'pendiente' THEN
    -- Reutilizar si ya hay pendiente_pago de esta oferta para este cliente.
    SELECT r.id INTO v_id
    FROM public.reservas r
    WHERE r.oferta_precio_id = p_oferta_id
      AND r.cliente_id = v_uid
      AND r.estado = 'pendiente_pago'
    ORDER BY r.created_at DESC
    LIMIT 1;
    IF v_id IS NOT NULL THEN
      RETURN v_id;
    END IF;
    RAISE EXCEPTION 'Esta propuesta ya no está disponible. Recarga la página.';
  END IF;

  SELECT * INTO v_bulto
  FROM public.anuncios_bultos
  WHERE id = v_oferta.anuncio_bulto_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Anuncio no encontrado.';
  END IF;

  IF v_bulto.user_id IS DISTINCT FROM v_uid THEN
    RAISE EXCEPTION 'No autorizado.';
  END IF;

  IF v_oferta.conductor_id IS NOT DISTINCT FROM v_uid THEN
    RAISE EXCEPTION 'No puedes aceptar tu propia propuesta.';
  END IF;

  v_neto := ROUND(COALESCE(v_oferta.precio_neto, 0), 2);
  v_total := ROUND(COALESCE(v_oferta.precio_total, 0), 2);
  v_comision := ROUND(v_total - v_neto, 2);
  IF v_total < 0.01 OR v_neto < 0 OR v_comision < 0 THEN
    RAISE EXCEPTION 'Precio de propuesta no válido.';
  END IF;

  v_cantidad := GREATEST(0, COALESCE(p_cantidad, 0));

  INSERT INTO public.reservas (
    tipo,
    anuncio_bulto_id,
    oferta_precio_id,
    transportista_id,
    cliente_id,
    cantidad,
    precio_neto,
    precio_total,
    comision_plataforma,
    estado,
    fecha_llegada_prevista,
    bulto_descripcion,
    bulto_medidas
  ) VALUES (
    'bulto_oferta',
    v_oferta.anuncio_bulto_id,
    p_oferta_id,
    v_oferta.conductor_id,
    v_uid,
    v_cantidad,
    v_neto,
    v_total,
    v_comision,
    'pendiente_pago',
    p_fecha_llegada,
    p_bulto_descripcion,
    p_bulto_medidas
  )
  RETURNING id INTO v_id;

  UPDATE public.ofertas_precio
  SET estado = 'aceptada'
  WHERE id = p_oferta_id;

  UPDATE public.ofertas_precio
  SET estado = 'rechazada'
  WHERE anuncio_bulto_id = v_oferta.anuncio_bulto_id
    AND id IS DISTINCT FROM p_oferta_id
    AND estado = 'pendiente';

  RETURN v_id;
END;
$$;

REVOKE ALL ON FUNCTION public.reservar_bulto_oferta_atomica(
  uuid, timestamptz, text, text, integer
) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.reservar_bulto_oferta_atomica(
  uuid, timestamptz, text, text, integer
) TO authenticated;
GRANT EXECUTE ON FUNCTION public.reservar_bulto_oferta_atomica(
  uuid, timestamptz, text, text, integer
) TO service_role;

NOTIFY pgrst, 'reload schema';
