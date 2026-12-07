-- 085: Reservar bulto del viaje (ruta_directa) sin que dos lo pillen a la vez.
-- Bloquea la ruta, comprueba y solo entonces inserta.
-- También rechaza viajes ya pasados.
-- Supabase → SQL Editor → pega TODO → Run.

CREATE OR REPLACE FUNCTION public.reservar_bulto_ruta_atomica(
  p_ruta_id uuid,
  p_cliente_id uuid,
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
  v_ruta public.rutas_conductores%ROWTYPE;
  v_id uuid;
  v_uid uuid := auth.uid();
  v_neto numeric;
  v_total numeric;
  v_comision numeric;
  v_propia uuid;
BEGIN
  IF v_uid IS NULL OR v_uid IS DISTINCT FROM p_cliente_id THEN
    RAISE EXCEPTION 'no autorizado';
  END IF;

  SELECT * INTO v_ruta
  FROM public.rutas_conductores
  WHERE id = p_ruta_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'viaje no encontrado';
  END IF;

  IF v_ruta.user_id = p_cliente_id THEN
    RAISE EXCEPTION 'No puedes reservar tu propio viaje.';
  END IF;

  IF v_ruta.estado IS DISTINCT FROM 'activa' THEN
    RAISE EXCEPTION 'Este viaje ya no está disponible.';
  END IF;

  -- Viaje ya pasado (llegada prevista; si no hay, fin del día de salida en España).
  IF COALESCE(
       v_ruta.fecha_llegada_prevista,
       ((v_ruta.fecha_salida::text || ' 23:59:59')::timestamp AT TIME ZONE 'Europe/Madrid')
     ) < NOW()
  THEN
    RAISE EXCEPTION 'Este viaje ya ha salido. No se puede reservar.';
  END IF;

  -- Si el mismo cliente ya tiene pendiente_pago, reutilizar (ampliar plaza+bulto).
  SELECT r.id INTO v_propia
  FROM public.reservas r
  WHERE r.ruta_conductor_id = p_ruta_id
    AND r.tipo = 'ruta_directa'
    AND r.cliente_id = p_cliente_id
    AND r.estado = 'pendiente_pago'
  LIMIT 1;

  IF v_propia IS NOT NULL THEN
    RETURN v_propia;
  END IF;

  IF EXISTS (
    SELECT 1 FROM public.reservas r
    WHERE r.ruta_conductor_id = p_ruta_id
      AND r.tipo = 'ruta_directa'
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
    RAISE EXCEPTION 'Este viaje ya tiene una reserva de bulto activa.';
  END IF;

  v_neto := ROUND(COALESCE(v_ruta.precio_neto, 0), 2);
  v_total := ROUND(COALESCE(v_ruta.precio_publicado, 0), 2);
  v_comision := ROUND(v_total - v_neto, 2);
  IF v_total < 0.01 OR v_neto < 0 THEN
    RAISE EXCEPTION 'Precio del viaje no válido.';
  END IF;

  INSERT INTO public.reservas (
    tipo,
    ruta_conductor_id,
    transportista_id,
    cliente_id,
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
    'ruta_directa',
    p_ruta_id,
    v_ruta.user_id,
    p_cliente_id,
    v_neto,
    v_total,
    v_comision,
    'pendiente_pago',
    v_ruta.fecha_llegada_prevista,
    p_bulto_descripcion,
    p_bulto_medidas,
    COALESCE(p_es_tramo, false),
    p_tramo_origen,
    p_tramo_destino,
    COALESCE(p_pide_rebaja, false)
  )
  RETURNING id INTO v_id;

  PERFORM public.sincronizar_ocupacion_ruta(p_ruta_id);

  RETURN v_id;
END;
$$;

REVOKE ALL ON FUNCTION public.reservar_bulto_ruta_atomica(
  uuid, uuid, text, text, boolean, text, text, boolean
) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.reservar_bulto_ruta_atomica(
  uuid, uuid, text, text, boolean, text, text, boolean
) TO authenticated;
GRANT EXECUTE ON FUNCTION public.reservar_bulto_ruta_atomica(
  uuid, uuid, text, text, boolean, text, text, boolean
) TO service_role;

-- Plazas (083): también rechazar viaje ya pasado.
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

  IF COALESCE(
       v_ruta.fecha_llegada_prevista,
       ((v_ruta.fecha_salida::text || ' 23:59:59')::timestamp AT TIME ZONE 'Europe/Madrid')
     ) < NOW()
  THEN
    RAISE EXCEPTION 'Este viaje ya ha salido. No se puede reservar.';
  END IF;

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

NOTIFY pgrst, 'reload schema';
