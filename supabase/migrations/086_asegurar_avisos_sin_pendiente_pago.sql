-- Avisos al conductor: NUNCA en pendiente_pago (aún no ha pagado).
-- El código TS ya lo filtraba; el RPC 032/033 seguía avisando igual.

CREATE OR REPLACE FUNCTION public.asegurar_avisos_conductor()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid uuid := auth.uid();
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'No autenticado';
  END IF;

  INSERT INTO public.notificaciones (user_id, tipo, titulo, mensaje, enlace, leida, metadata)
  SELECT
    r.transportista_id,
    'nueva_reserva',
    'Nueva reserva',
    'Tienes una nueva reserva pendiente de aceptar.',
    '/reservas/' || r.id::text,
    false,
    jsonb_build_object('reserva_id', r.id)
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
        AND n.tipo = 'nueva_reserva'
        AND (n.metadata->>'reserva_id') = r.id::text
    );
END;
$$;

REVOKE ALL ON FUNCTION public.asegurar_avisos_conductor() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.asegurar_avisos_conductor() TO authenticated;
GRANT EXECUTE ON FUNCTION public.asegurar_avisos_conductor() TO service_role;
