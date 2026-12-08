-- 093: chat vuelve a avisar; no duplicar plaza+bulto; viaje ya salido en plazas.
-- Supabase → SQL Editor → pega TODO → Run.

-- Avisos de chat: si ya existe, actualizar mensaje y marcar no leído (cada mensaje cuenta).
CREATE OR REPLACE FUNCTION public.crear_notificacion(
  p_user_id uuid,
  p_tipo text,
  p_titulo text,
  p_mensaje text,
  p_enlace text
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_id uuid;
  v_tipo public.tipo_notificacion;
BEGIN
  IF p_user_id IS NULL THEN
    RAISE EXCEPTION 'sin usuario';
  END IF;
  IF p_titulo IS NULL OR length(btrim(p_titulo)) = 0 THEN
    RAISE EXCEPTION 'sin titulo';
  END IF;

  BEGIN
    v_tipo := p_tipo::public.tipo_notificacion;
  EXCEPTION
    WHEN invalid_text_representation OR datatype_mismatch THEN
      RAISE EXCEPTION 'tipo de aviso no valido: %', p_tipo;
  END;

  -- Chat: refrescar el aviso existente (no silenciar el 2º mensaje en adelante).
  IF v_tipo = 'nuevo_mensaje_chat'::public.tipo_notificacion THEN
    SELECT n.id INTO v_id
    FROM public.notificaciones n
    WHERE n.user_id = p_user_id
      AND n.enlace IS NOT DISTINCT FROM p_enlace
      AND n.tipo = 'nuevo_mensaje_chat'::public.tipo_notificacion
    ORDER BY n.created_at DESC
    LIMIT 1;

    IF v_id IS NOT NULL THEN
      UPDATE public.notificaciones
      SET
        titulo = p_titulo,
        mensaje = COALESCE(p_mensaje, ''),
        leida = false,
        created_at = now()
      WHERE id = v_id;
      RETURN v_id;
    END IF;

    INSERT INTO public.notificaciones (user_id, tipo, titulo, mensaje, enlace)
    VALUES (
      p_user_id,
      v_tipo,
      p_titulo,
      COALESCE(p_mensaje, ''),
      p_enlace
    )
    RETURNING id INTO v_id;
    RETURN v_id;
  END IF;

  SELECT n.id INTO v_id
  FROM public.notificaciones n
  WHERE n.user_id = p_user_id
    AND n.enlace IS NOT DISTINCT FROM p_enlace
    AND n.titulo = p_titulo
  LIMIT 1;

  IF v_id IS NOT NULL THEN
    RETURN v_id;
  END IF;

  INSERT INTO public.notificaciones (user_id, tipo, titulo, mensaje, enlace)
  VALUES (
    p_user_id,
    v_tipo,
    p_titulo,
    COALESCE(p_mensaje, ''),
    p_enlace
  )
  RETURNING id INTO v_id;

  RETURN v_id;
END;
$$;

REVOKE ALL ON FUNCTION public.crear_notificacion(uuid, text, text, text, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.crear_notificacion(uuid, text, text, text, text) TO service_role;

-- Avisos conductor: no crear otro de plaza si ya hay bulto del mismo cliente/ruta.
DROP FUNCTION IF EXISTS public.asegurar_avisos_conductor();

CREATE OR REPLACE FUNCTION public.asegurar_avisos_conductor()
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_count integer := 0;
BEGIN
  IF v_uid IS NULL THEN
    RETURN 0;
  END IF;

  INSERT INTO public.notificaciones (user_id, tipo, titulo, mensaje, enlace)
  SELECT
    r.transportista_id,
    CASE
      WHEN r.estado = 'pendiente_aprobacion'
        THEN 'reserva_pendiente_aprobacion'::public.tipo_notificacion
      ELSE 'reserva_confirmada'::public.tipo_notificacion
    END,
    CASE
      WHEN r.estado = 'pendiente_aprobacion'
        THEN 'Nueva solicitud de reserva'
      ELSE 'Nueva reserva confirmada'
    END,
    CASE
      WHEN r.estado = 'pendiente_aprobacion'
        THEN 'Tienes unas horas para aceptar o rechazar esta reserva.'
      ELSE 'Un usuario ha reservado tu viaje. Revisa el chat.'
    END,
    CASE
      WHEN r.estado = 'pendiente_aprobacion'
        THEN '/reservas/' || r.id::text
      ELSE '/reservas/' || r.id::text || '/chat'
    END
  FROM public.reservas r
  WHERE r.transportista_id = v_uid
    AND r.estado IN (
      'pendiente_aprobacion',
      'confirmada',
      'pagado_escrow',
      'en_transito',
      'entregado',
      'disputa'
    )
    -- Plaza del mismo lote que un bulto: el aviso lo lleva el bulto.
    AND NOT (
      r.tipo = 'capacidad_extra'
      AND r.ruta_conductor_id IS NOT NULL
      AND EXISTS (
        SELECT 1
        FROM public.reservas b
        WHERE b.ruta_conductor_id = r.ruta_conductor_id
          AND b.cliente_id = r.cliente_id
          AND b.tipo = 'ruta_directa'
          AND b.estado IN (
            'pendiente_aprobacion',
            'confirmada',
            'pagado_escrow',
            'en_transito',
            'entregado',
            'disputa'
          )
      )
    )
    AND NOT EXISTS (
      SELECT 1
      FROM public.notificaciones n
      WHERE n.user_id = r.transportista_id
        AND (
          n.enlace = '/reservas/' || r.id::text
          OR n.enlace = '/reservas/' || r.id::text || '/chat'
        )
    );

  GET DIAGNOSTICS v_count = ROW_COUNT;
  RETURN v_count;
END;
$$;

REVOKE ALL ON FUNCTION public.asegurar_avisos_conductor() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.asegurar_avisos_conductor() TO authenticated;
GRANT EXECUTE ON FUNCTION public.asegurar_avisos_conductor() TO service_role;

-- Plazas: recuperar «viaje ya salido» + cantidad bulto al reutilizar + renovar created_at.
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

  -- Precios oficiales de la oferta (se ignoran los del cliente).
  v_neto := ROUND(COALESCE(v_oferta.precio_neto, 0) * p_cantidad, 2);
  v_total := ROUND(COALESCE(v_oferta.precio_publicado, 0) * p_cantidad, 2);
  v_comision := ROUND(v_total - v_neto, 2);
  IF v_total < 0.01 OR v_neto < 0 THEN
    RAISE EXCEPTION 'Precio de oferta no válido.';
  END IF;

  IF v_oferta.tipo <> 'asiento' AND p_cantidad <> 1 THEN
    RAISE EXCEPTION 'Solo puedes reservar un bulto por oferta.';
  END IF;

  -- Mismo cliente + misma oferta ya pendiente: reutilizar (actualiza cantidad/precio).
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
    IF v_oferta.tipo = 'asiento' THEN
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
      -- Renovar reloj: si no, el cron puede anular un pago nuevo en curso.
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
