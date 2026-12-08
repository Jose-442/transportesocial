-- 092: saldo_acumulado atómico + avisos conductor no duplican /chat.
-- Supabase → SQL Editor → pega TODO → Run.

CREATE OR REPLACE FUNCTION public.sumar_saldo_acumulado(
  p_user_id uuid,
  p_delta numeric
)
RETURNS numeric
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_nuevo numeric;
BEGIN
  IF p_user_id IS NULL THEN
    RAISE EXCEPTION 'sin usuario';
  END IF;
  UPDATE public.profiles
  SET saldo_acumulado = round(
        (coalesce(saldo_acumulado, 0) + coalesce(p_delta, 0))::numeric,
        2
      ),
      updated_at = now()
  WHERE id = p_user_id
  RETURNING saldo_acumulado INTO v_nuevo;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'perfil no encontrado';
  END IF;
  RETURN v_nuevo;
END;
$$;

REVOKE ALL ON FUNCTION public.sumar_saldo_acumulado(uuid, numeric) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.sumar_saldo_acumulado(uuid, numeric) TO service_role;

-- Avisos: no crear otro si ya hay /reservas/id o /reservas/id/chat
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

NOTIFY pgrst, 'reload schema';
