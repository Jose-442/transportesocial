-- Quitar la bicicleta. La moto se queda.
-- Si alguna cuenta ya tenía bici, se borra ese vehículo para que registre otro.
-- Los viajes de bici que siguieran activos y sin reserva pasan a caducado.
-- Supabase → SQL Editor → pega TODO este archivo → Run.

UPDATE public.rutas_conductores r
SET estado = 'caducada'
WHERE r.estado = 'activa'
  AND EXISTS (
    SELECT 1
    FROM public.profiles p
    WHERE p.id = r.user_id
      AND p.vehiculo_tipo = 'bici'
  )
  AND NOT EXISTS (
    SELECT 1
    FROM public.reservas s
    WHERE s.ruta_conductor_id = r.id
      AND s.estado IN (
        'pendiente_pago',
        'pendiente_aprobacion',
        'confirmada',
        'pagado_escrow',
        'en_transito',
        'entregado',
        'disputa'
      )
  );

UPDATE public.profiles
SET
  vehiculo_tipo = NULL,
  vehiculo_marca = NULL,
  vehiculo_modelo = NULL,
  vehiculo_anio = NULL,
  distintivo_ambiental = NULL,
  vehiculo_matricula = NULL
WHERE vehiculo_tipo = 'bici';

ALTER TABLE public.profiles
  DROP CONSTRAINT IF EXISTS profiles_vehiculo_tipo_check;

ALTER TABLE public.profiles
  ADD CONSTRAINT profiles_vehiculo_tipo_check
  CHECK (
    vehiculo_tipo IS NULL
    OR vehiculo_tipo IN (
      'coche',
      'monovolumen',
      'furgoneta_pequena',
      'furgon_grande',
      'camion_mediano',
      'trailer',
      'pickup',
      'remolque_abierto',
      'moto'
    )
  );
