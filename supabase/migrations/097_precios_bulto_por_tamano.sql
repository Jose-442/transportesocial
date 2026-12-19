-- 097: Varios precios de bulto por tamaño en la misma ruta + reserva eligiendo tamaño.
-- Supabase → SQL Editor → pega TODO → Run.

ALTER TABLE public.rutas_conductores
  ADD COLUMN IF NOT EXISTS precios_bulto jsonb;

COMMENT ON COLUMN public.rutas_conductores.precios_bulto IS
  'Lista JSON [{tamano, neto, publicado}, ...]. precio_neto/publicado de la ruta = el más barato (Desde).';

DROP FUNCTION IF EXISTS public.reservar_bulto_ruta_atomica(
  uuid, uuid, text, text, boolean, text, text, boolean
);
DROP FUNCTION IF EXISTS public.reservar_bulto_ruta_atomica(
  uuid, uuid, text, text, boolean, text, text, boolean, text
);

CREATE OR REPLACE FUNCTION public.reservar_bulto_ruta_atomica(
  p_ruta_id uuid,
  p_cliente_id uuid,
  p_bulto_descripcion text,
  p_bulto_medidas text DEFAULT NULL,
  p_es_tramo boolean DEFAULT false,
  p_tramo_origen text DEFAULT NULL,
  p_tramo_destino text DEFAULT NULL,
  p_pide_rebaja boolean DEFAULT false,
  p_espacio_tamano text DEFAULT NULL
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
  v_elem jsonb;
  v_medidas text;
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

  IF v_ruta.estado NOT IN ('activa', 'reservada') THEN
    RAISE EXCEPTION 'Este viaje ya no está disponible.';
  END IF;

  IF COALESCE(
       v_ruta.fecha_llegada_prevista,
       ((v_ruta.fecha_salida::text || ' 23:59:59')::timestamp AT TIME ZONE 'Europe/Madrid')
     ) < NOW()
  THEN
    RAISE EXCEPTION 'Este viaje ya ha salido. No se puede reservar.';
  END IF;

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
  v_medidas := p_bulto_medidas;

  IF p_espacio_tamano IS NOT NULL AND length(trim(p_espacio_tamano)) > 0
     AND v_ruta.precios_bulto IS NOT NULL
     AND jsonb_typeof(v_ruta.precios_bulto) = 'array'
  THEN
    SELECT e INTO v_elem
    FROM jsonb_array_elements(v_ruta.precios_bulto) AS e
    WHERE e->>'tamano' = trim(p_espacio_tamano)
    LIMIT 1;

    IF v_elem IS NULL THEN
      RAISE EXCEPTION 'Ese tamaño de bulto no está en este viaje.';
    END IF;

    v_neto := ROUND(COALESCE((v_elem->>'neto')::numeric, 0), 2);
    v_total := ROUND(COALESCE((v_elem->>'publicado')::numeric, 0), 2);
    v_medidas := COALESCE(NULLIF(trim(p_bulto_medidas), ''), trim(p_espacio_tamano));
  END IF;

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
    v_medidas,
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

-- Solo la firma nueva (9 args). No hacer REVOKE de la de 8: tras el DROP ya no existe y falla.
REVOKE ALL ON FUNCTION public.reservar_bulto_ruta_atomica(
  uuid, uuid, text, text, boolean, text, text, boolean, text
) FROM PUBLIC;

GRANT EXECUTE ON FUNCTION public.reservar_bulto_ruta_atomica(
  uuid, uuid, text, text, boolean, text, text, boolean, text
) TO authenticated;
GRANT EXECUTE ON FUNCTION public.reservar_bulto_ruta_atomica(
  uuid, uuid, text, text, boolean, text, text, boolean, text
) TO service_role;
