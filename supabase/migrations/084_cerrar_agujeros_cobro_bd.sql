-- 084: Cerrar agujeros graves de cobro / reservas / avisos.
-- Supabase → SQL Editor → pega TODO → Run.

-- ---------------------------------------------------------------------------
-- 1) Nadie desde el navegador puede «marcar pagado» sin Stripe.
-- ---------------------------------------------------------------------------
REVOKE ALL ON FUNCTION public.marcar_pago_reservas(uuid[], text, timestamptz, timestamptz) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.marcar_pago_reservas(uuid[], text, timestamptz, timestamptz) FROM anon;
REVOKE ALL ON FUNCTION public.marcar_pago_reservas(uuid[], text, timestamptz, timestamptz) FROM authenticated;
GRANT EXECUTE ON FUNCTION public.marcar_pago_reservas(uuid[], text, timestamptz, timestamptz) TO service_role;

-- ---------------------------------------------------------------------------
-- 2) Nadie marca «reembolsado» en BD sin pasar por el servidor / Stripe.
-- ---------------------------------------------------------------------------
REVOKE ALL ON FUNCTION public.marcar_cobro_reembolsado(text) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.marcar_cobro_reembolsado(text) FROM anon;
REVOKE ALL ON FUNCTION public.marcar_cobro_reembolsado(text) FROM authenticated;
GRANT EXECUTE ON FUNCTION public.marcar_cobro_reembolsado(text) TO service_role;

-- ---------------------------------------------------------------------------
-- 3) Avisos a otros usuarios: solo el servidor (evita spam/phishing).
-- ---------------------------------------------------------------------------
REVOKE ALL ON FUNCTION public.crear_notificacion(uuid, text, text, text, text) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.crear_notificacion(uuid, text, text, text, text) FROM anon;
REVOKE ALL ON FUNCTION public.crear_notificacion(uuid, text, text, text, text) FROM authenticated;
GRANT EXECUTE ON FUNCTION public.crear_notificacion(uuid, text, text, text, text) TO service_role;

DROP POLICY IF EXISTS "Sistema crea notificaciones" ON public.notificaciones;
-- El usuario solo puede crear avisos para sí mismo (casi no se usa; la web usa RPC admin).
CREATE POLICY "Usuario crea su propia notificacion"
  ON public.notificaciones FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid());

-- ---------------------------------------------------------------------------
-- 4) Transacciones: el navegador no inventa cobros de viaje.
--    (La tasa de publicación la guarda el servidor con service_role.)
-- ---------------------------------------------------------------------------
DROP POLICY IF EXISTS "Sistema inserta transacciones" ON public.transacciones;

-- ---------------------------------------------------------------------------
-- 5) Al CREAR una reserva desde el cliente: solo pendiente_pago, precios >= 0,
--    y no puedes ser a la vez cliente y conductor.
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.reservas_proteger_insert()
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

  IF NEW.cliente_id IS DISTINCT FROM auth.uid() THEN
    RAISE EXCEPTION 'Solo puedes crear reservas a tu nombre';
  END IF;

  IF NEW.cliente_id IS NOT DISTINCT FROM NEW.transportista_id THEN
    RAISE EXCEPTION 'No puedes reservar tu propio viaje';
  END IF;

  IF NEW.estado IS DISTINCT FROM 'pendiente_pago' THEN
    RAISE EXCEPTION 'La reserva nueva solo puede quedar pendiente de pago';
  END IF;

  IF NEW.pagada_en IS NOT NULL
     OR NEW.aceptada_en IS NOT NULL
     OR NEW.expira_aprobacion_en IS NOT NULL
     OR NEW.plazo_reclamacion_hasta IS NOT NULL
  THEN
    RAISE EXCEPTION 'No está permitido inventar fechas de cobro al crear la reserva';
  END IF;

  IF COALESCE(NEW.precio_total, 0) < 0
     OR COALESCE(NEW.precio_neto, 0) < 0
     OR COALESCE(NEW.comision_plataforma, 0) < 0
  THEN
    RAISE EXCEPTION 'Precio de reserva no válido';
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS reservas_proteger_insert ON public.reservas;
CREATE TRIGGER reservas_proteger_insert
  BEFORE INSERT ON public.reservas
  FOR EACH ROW
  EXECUTE FUNCTION public.reservas_proteger_insert();

REVOKE ALL ON FUNCTION public.reservas_proteger_insert() FROM PUBLIC;

-- ---------------------------------------------------------------------------
-- 6) Reserva atómica: precios SIEMPRE desde la oferta (no los manda el cliente).
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.reservar_capacidad_atomica(
  p_oferta_id uuid,
  p_cliente_id uuid,
  p_cantidad integer,
  p_precio_neto numeric,
  p_precio_total numeric,
  p_comision numeric,
  p_fecha_llegada timestamptz,
  p_bulto_descripcion text,
  p_bulto_medidas text DEFAULT NULL,
  p_es_tramo boolean DEFAULT false,
  p_tramo_origen text DEFAULT NULL,
  p_tramo_destino text DEFAULT NULL,
  p_pide_rebaja boolean DEFAULT false
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_oferta public.ofertas_capacidad%ROWTYPE;
  v_ruta public.rutas_conductores%ROWTYPE;
  v_ocupadas integer;
  v_id uuid;
  v_uid uuid := auth.uid();
  v_neto numeric;
  v_total numeric;
  v_comision numeric;
BEGIN
  IF v_uid IS NULL OR v_uid IS DISTINCT FROM p_cliente_id THEN
    RAISE EXCEPTION 'no autorizado';
  END IF;
  IF p_cantidad IS NULL OR p_cantidad < 1 THEN
    RAISE EXCEPTION 'cantidad invalida';
  END IF;

  SELECT * INTO v_oferta
  FROM public.ofertas_capacidad
  WHERE id = p_oferta_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'oferta no encontrada';
  END IF;

  SELECT * INTO v_ruta
  FROM public.rutas_conductores
  WHERE id = v_oferta.ruta_conductor_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'viaje no encontrado';
  END IF;

  IF v_ruta.user_id = p_cliente_id THEN
    RAISE EXCEPTION 'No puedes reservar tu propio viaje.';
  END IF;

  IF v_ruta.estado NOT IN ('activa', 'reservada') THEN
    RAISE EXCEPTION 'Este viaje no acepta reservas ahora.';
  END IF;

  -- Precios oficiales de la oferta (se ignoran los del cliente).
  v_neto := ROUND(COALESCE(v_oferta.precio_neto, 0) * p_cantidad, 2);
  v_total := ROUND(COALESCE(v_oferta.precio_publicado, 0) * p_cantidad, 2);
  v_comision := ROUND(v_total - v_neto, 2);
  IF v_total < 0.01 OR v_neto < 0 THEN
    RAISE EXCEPTION 'Precio de oferta no válido.';
  END IF;

  IF v_oferta.tipo = 'asiento' THEN
    v_ocupadas := public.contar_plazas_ocupadas_oferta(p_oferta_id);
    IF v_ocupadas + p_cantidad > v_oferta.plazas_totales THEN
      RAISE EXCEPTION 'No hay suficientes plazas disponibles.';
    END IF;
  ELSE
    IF EXISTS (
      SELECT 1 FROM public.reservas r
      WHERE r.oferta_capacidad_id = p_oferta_id
        AND r.estado IN (
          'pendiente_pago',
          'pendiente_aprobacion',
          'confirmada',
          'pagado_escrow',
          'en_transito',
          'entregado',
          'disputa'
        )
    ) THEN
      RAISE EXCEPTION 'Ese bulto ya no está libre.';
    END IF;
    IF p_cantidad <> 1 THEN
      RAISE EXCEPTION 'Solo puedes reservar un bulto por oferta.';
    END IF;
  END IF;

  INSERT INTO public.reservas (
    tipo,
    ruta_conductor_id,
    oferta_capacidad_id,
    transportista_id,
    cliente_id,
    cantidad,
    precio_neto,
    precio_total,
    comision_plataforma,
    estado,
    fecha_llegada_prevista,
    bulto_descripcion,
    bulto_medidas,
    es_tramo,
    tramo_origen,
    tramo_destino,
    pide_rebaja
  ) VALUES (
    'capacidad_extra',
    v_oferta.ruta_conductor_id,
    p_oferta_id,
    v_ruta.user_id,
    p_cliente_id,
    p_cantidad,
    v_neto,
    v_total,
    v_comision,
    'pendiente_pago',
    p_fecha_llegada,
    p_bulto_descripcion,
    p_bulto_medidas,
    COALESCE(p_es_tramo, false),
    p_tramo_origen,
    p_tramo_destino,
    COALESCE(p_pide_rebaja, false)
  )
  RETURNING id INTO v_id;

  PERFORM public.sincronizar_ocupacion_ruta(v_oferta.ruta_conductor_id);

  RETURN v_id;
END;
$$;

REVOKE ALL ON FUNCTION public.reservar_capacidad_atomica(
  uuid, uuid, integer, numeric, numeric, numeric, timestamptz, text, text, boolean, text, text, boolean
) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.reservar_capacidad_atomica(
  uuid, uuid, integer, numeric, numeric, numeric, timestamptz, text, text, boolean, text, text, boolean
) TO authenticated;
GRANT EXECUTE ON FUNCTION public.reservar_capacidad_atomica(
  uuid, uuid, integer, numeric, numeric, numeric, timestamptz, text, text, boolean, text, text, boolean
) TO service_role;

NOTIFY pgrst, 'reload schema';
