-- Cuentas canceladas: el correo queda libre para volver a registrarse.
-- Si ya pagaron un viaje, se guarda DNI y teléfono para no repetir el descuento.
-- Supabase → SQL Editor → pega TODO este archivo → Run.

-- Quien sigue dado de alta y ya pagó: dejar constancia del DNI y el teléfono.
INSERT INTO public.descuentos_primer_viaje (
  cliente_id,
  documento,
  telefono,
  reserva_ids,
  pagado_en
)
SELECT
  p.id,
  NULLIF(upper(regexp_replace(coalesce(p.documento_identidad, ''), '[\s.-]', '', 'g')), ''),
  CASE
    WHEN regexp_replace(coalesce(p.phone, ''), '\D', '', 'g') ~ '^(34)?[67][0-9]{8}$'
      THEN '+34' || right(regexp_replace(p.phone, '\D', '', 'g'), 9)
    ELSE NULL
  END,
  ARRAY(
    SELECT r.id
    FROM public.reservas r
    WHERE r.cliente_id = p.id
      AND (
        r.pagada_en IS NOT NULL
        OR r.estado IN (
          'pendiente_aprobacion',
          'confirmada',
          'pagado_escrow',
          'en_transito',
          'entregado',
          'disputa',
          'liberado'
        )
      )
  ),
  now()
FROM public.profiles p
WHERE EXISTS (
  SELECT 1
  FROM public.reservas r
  WHERE r.cliente_id = p.id
    AND (
      r.pagada_en IS NOT NULL
      OR r.estado IN (
        'pendiente_aprobacion',
        'confirmada',
        'pagado_escrow',
        'en_transito',
        'entregado',
        'disputa',
        'liberado'
      )
    )
)
AND NOT EXISTS (
  SELECT 1
  FROM public.descuentos_primer_viaje d
  WHERE d.documento IS NOT NULL
    AND d.documento = NULLIF(upper(regexp_replace(coalesce(p.documento_identidad, ''), '[\s.-]', '', 'g')), '')
    AND d.pagado_en IS NOT NULL
    AND d.cliente_id <> p.id
)
AND NOT EXISTS (
  SELECT 1
  FROM public.descuentos_primer_viaje d
  WHERE d.telefono IS NOT NULL
    AND d.pagado_en IS NOT NULL
    AND d.cliente_id <> p.id
    AND d.telefono = CASE
      WHEN regexp_replace(coalesce(p.phone, ''), '\D', '', 'g') ~ '^(34)?[67][0-9]{8}$'
        THEN '+34' || right(regexp_replace(p.phone, '\D', '', 'g'), 9)
      ELSE NULL
    END
)
ON CONFLICT (cliente_id) DO UPDATE
SET
  documento = COALESCE(EXCLUDED.documento, public.descuentos_primer_viaje.documento),
  telefono = COALESCE(EXCLUDED.telefono, public.descuentos_primer_viaje.telefono),
  reserva_ids = EXCLUDED.reserva_ids,
  pagado_en = COALESCE(public.descuentos_primer_viaje.pagado_en, EXCLUDED.pagado_en);

-- Cuentas ya canceladas que siguen ocupando el correo.
UPDATE auth.users u
SET
  email = 'cuenta-eliminada-' || u.id::text || '@example.invalid',
  updated_at = now()
FROM public.profiles p
WHERE p.id = u.id
  AND p.display_name = 'Usuario eliminado'
  AND u.email IS NOT NULL
  AND u.email NOT LIKE 'cuenta-eliminada-%@example.invalid';

UPDATE auth.identities i
SET
  identity_data = jsonb_set(
    coalesce(i.identity_data, '{}'::jsonb),
    '{email}',
    to_jsonb('cuenta-eliminada-' || i.user_id::text || '@example.invalid'),
    true
  ),
  updated_at = now()
FROM public.profiles p
WHERE p.id = i.user_id
  AND p.display_name = 'Usuario eliminado'
  AND i.provider = 'email';
