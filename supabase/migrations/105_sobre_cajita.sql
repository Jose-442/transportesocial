-- Sobre o cajita muy pequeña: apartado propio, con foto, sin ocupar el bulto
-- y sin marcar el viaje lleno. El conductor puede llevar las que quiera.
-- Supabase → SQL Editor → New query → pega TODO → Run.

ALTER TYPE public.tipo_oferta_capacidad ADD VALUE IF NOT EXISTS 'sobre';

DROP POLICY IF EXISTS "Conductor crea sobre al publicar ruta" ON public.ofertas_capacidad;

CREATE POLICY "Conductor crea sobre al publicar ruta"
  ON public.ofertas_capacidad FOR INSERT TO authenticated
  WITH CHECK (
    tipo::text = 'sobre'
    AND EXISTS (
      SELECT 1 FROM public.rutas_conductores rc
      WHERE rc.id = ruta_conductor_id
        AND rc.user_id = auth.uid()
        AND rc.estado IN ('activa', 'reservada')
    )
  );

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
  v_propia uuid;
  v_uid uuid := auth.uid();
  v_neto numeric;
  v_total numeric;
  v_comision numeric;
  v_es_sobre boolean;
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

  v_es_sobre := v_oferta.tipo::text = 'sobre';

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

  IF v_oferta.tipo::text <> 'asiento' AND p_cantidad <> 1 THEN
    RAISE EXCEPTION 'Solo puedes reservar un bulto por oferta.';
  END IF;

  SELECT r.id INTO v_propia
  FROM public.reservas r
  WHERE r.oferta_capacidad_id = p_oferta_id
    AND r.cliente_id = p_cliente_id
    AND r.tipo = 'capacidad_extra'
    AND r.estado = 'pendiente_pago'
  ORDER BY r.created_at ASC
  LIMIT 1
  FOR UPDATE;

  IF v_propia IS NOT NULL THEN
    IF v_oferta.tipo::text = 'asiento' THEN
      v_ocupadas := public.contar_plazas_ocupadas_oferta(p_oferta_id);
      v_ocupadas := v_ocupadas - COALESCE(
        (SELECT COALESCE(r.cantidad, 1) FROM public.reservas r WHERE r.id = v_propia),
        0
      );
      IF v_ocupadas + p_cantidad > v_oferta.plazas_totales THEN
        RAISE EXCEPTION 'No hay suficientes plazas disponibles.';
      END IF;
    END IF;

    UPDATE public.reservas
    SET
      cantidad = p_cantidad,
      precio_neto = v_neto,
      precio_total = v_total,
      comision_plataforma = v_comision,
      fecha_llegada_prevista = p_fecha_llegada,
      bulto_descripcion = p_bulto_descripcion,
      bulto_medidas = p_bulto_medidas,
      es_tramo = COALESCE(p_es_tramo, false),
      tramo_origen = p_tramo_origen,
      tramo_destino = p_tramo_destino,
      pide_rebaja = COALESCE(p_pide_rebaja, false),
      created_at = now()
    WHERE id = v_propia;

    UPDATE public.reservas
    SET
      estado = 'cancelado',
      motivo_cancelacion = 'No se completó el pago a tiempo. Reserva duplicada sustituida por un reintento.'
    WHERE oferta_capacidad_id = p_oferta_id
      AND cliente_id = p_cliente_id
      AND tipo = 'capacidad_extra'
      AND estado = 'pendiente_pago'
      AND id IS DISTINCT FROM v_propia;

    PERFORM public.sincronizar_ocupacion_ruta(v_oferta.ruta_conductor_id);
    RETURN v_propia;
  END IF;

  IF v_oferta.tipo::text = 'asiento' THEN
    v_ocupadas := public.contar_plazas_ocupadas_oferta(p_oferta_id);
    IF v_ocupadas + p_cantidad > v_oferta.plazas_totales THEN
      RAISE EXCEPTION 'No hay suficientes plazas disponibles.';
    END IF;
  ELSIF NOT v_es_sobre THEN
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

-- Aceptar un sobre no deja el viaje como reservado ni lleno.
CREATE OR REPLACE FUNCTION public.aceptar_reserva_conductor(p_id uuid)
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_role text := coalesce(auth.role(), '');
  v_cliente uuid;
  v_ruta uuid;
  v_transportista uuid;
  v_n integer := 0;
BEGIN
  SELECT cliente_id, ruta_conductor_id, transportista_id
    INTO v_cliente, v_ruta, v_transportista
  FROM public.reservas
  WHERE id = p_id;

  IF v_cliente IS NULL THEN
    RAISE EXCEPTION 'reserva no encontrada';
  END IF;

  IF v_role IN ('service_role', 'postgres') THEN
    NULL;
  ELSIF v_uid IS NOT NULL AND v_uid = v_transportista THEN
    NULL;
  ELSE
    RAISE EXCEPTION 'no autorizado';
  END IF;

  UPDATE public.reservas r
  SET
    estado = 'confirmada',
    aceptada_en = now(),
    expira_aprobacion_en = NULL
  WHERE r.estado = 'pendiente_aprobacion'
    AND r.cliente_id = v_cliente
    AND r.transportista_id = v_transportista
    AND (
      r.id = p_id
      OR (v_ruta IS NOT NULL AND r.ruta_conductor_id = v_ruta)
    );

  GET DIAGNOSTICS v_n = ROW_COUNT;

  IF v_n > 0 THEN
    BEGIN
      IF v_ruta IS NOT NULL AND EXISTS (
        SELECT 1
        FROM public.reservas r
        LEFT JOIN public.ofertas_capacidad o ON o.id = r.oferta_capacidad_id
        WHERE r.ruta_conductor_id = v_ruta
          AND r.estado IN (
            'confirmada',
            'pagado_escrow',
            'en_transito',
            'entregado',
            'disputa'
          )
          AND NOT (
            r.tipo = 'capacidad_extra'
            AND COALESCE(o.tipo::text, '') = 'sobre'
          )
      ) THEN
        UPDATE public.rutas_conductores
        SET estado = 'reservada'
        WHERE id = v_ruta;
      END IF;

      INSERT INTO public.chat_canales (reserva_id, abierto)
      VALUES (p_id, true)
      ON CONFLICT (reserva_id) DO UPDATE
      SET abierto = true, cerrado_en = NULL;
    EXCEPTION
      WHEN OTHERS THEN
        RAISE WARNING 'post-aceptar %: %', p_id, SQLERRM;
    END;

    RETURN 'confirmada';
  END IF;

  RETURN (
    SELECT r.estado::text FROM public.reservas r WHERE r.id = p_id
  );
END;
$$;

REVOKE ALL ON FUNCTION public.aceptar_reserva_conductor(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.aceptar_reserva_conductor(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.aceptar_reserva_conductor(uuid) TO service_role;

NOTIFY pgrst, 'reload schema';
