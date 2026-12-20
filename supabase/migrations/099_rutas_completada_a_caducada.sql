-- Tras 098: los «completada» sin reserva real pasan a caducada.
-- Pegar en Supabase SQL y Run (después del ALTER del 098).

UPDATE public.rutas_conductores r
SET estado = 'caducada'
WHERE r.estado = 'completada'
  AND NOT EXISTS (
    SELECT 1
    FROM public.reservas res
    WHERE res.ruta_conductor_id = r.id
      AND res.estado IN (
        'confirmada',
        'pagado_escrow',
        'en_transito',
        'entregado',
        'disputa',
        'liberado'
      )
  );
