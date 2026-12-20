-- Viajes activos que se pasan sin reservar → caducada (no «completada»).
-- Completada sigue siendo solo cuando hubo viaje/reserva de verdad.
-- Pegar este ALTER primero en Supabase SQL y Run. Luego el 099.

ALTER TYPE public.estado_ruta ADD VALUE IF NOT EXISTS 'caducada';
