-- 108: Bono energético estimado por reserva de plaza.
-- Guarda kilómetros, kWh y el estado. No mueve dinero ni el saldo de cobros.
-- El estado «pagado» queda reservado: esta migración no lo usa.
-- Supabase → SQL Editor → pega TODO este archivo → Run.

CREATE TABLE IF NOT EXISTS public.bonos_energeticos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reserva_id UUID NOT NULL UNIQUE REFERENCES public.reservas(id) ON DELETE CASCADE,
  cliente_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  transportista_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  origen TEXT NOT NULL,
  destino TEXT NOT NULL,
  km NUMERIC(10, 2),
  kwh NUMERIC(12, 3),
  num_pasajeros INTEGER NOT NULL CHECK (num_pasajeros >= 1),
  vehiculo_tipo TEXT,
  cae_oficial_posible BOOLEAN NOT NULL DEFAULT false,
  estado TEXT NOT NULL DEFAULT 'pendiente'
    CHECK (estado IN ('pendiente', 'validado', 'rechazado', 'pagado')),
  validado_en TIMESTAMPTZ,
  rechazado_motivo TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE public.bonos_energeticos IS
  'Ahorro estimado del pasajero. kWh = 0,705 × km × plazas. No es un CAE certificado ni un saldo en euros.';
COMMENT ON COLUMN public.bonos_energeticos.cae_oficial_posible IS
  'true solo si el viaje encaja en la ficha TRA030: turismo, provincias distintas en España y al menos una plaza. No significa que el certificado ya exista.';
COMMENT ON COLUMN public.bonos_energeticos.estado IS
  'pendiente, validado, rechazado o pagado. pagado no se marca en esta fase.';

CREATE INDEX IF NOT EXISTS idx_bonos_energeticos_cliente
  ON public.bonos_energeticos (cliente_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_bonos_energeticos_transportista
  ON public.bonos_energeticos (transportista_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_bonos_energeticos_estado
  ON public.bonos_energeticos (estado);

CREATE TABLE IF NOT EXISTS public.bonos_confirmaciones (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  bono_id UUID NOT NULL REFERENCES public.bonos_energeticos(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  momento TEXT NOT NULL CHECK (momento IN ('salida', 'llegada')),
  confirmado_en TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  lat DOUBLE PRECISION,
  lng DOUBLE PRECISION,
  UNIQUE (bono_id, user_id, momento),
  CHECK (
    (lat IS NULL OR (lat BETWEEN -90 AND 90))
    AND (lng IS NULL OR (lng BETWEEN -180 AND 180))
  )
);

COMMENT ON TABLE public.bonos_confirmaciones IS
  'Confirmación de salida o llegada por el conductor o por quien reservó. La hora es la del servidor.';

CREATE INDEX IF NOT EXISTS idx_bonos_confirmaciones_bono
  ON public.bonos_confirmaciones (bono_id);

ALTER TABLE public.bonos_energeticos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bonos_confirmaciones ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Participante ve su bono" ON public.bonos_energeticos;
CREATE POLICY "Participante ve su bono"
  ON public.bonos_energeticos FOR SELECT TO authenticated
  USING (cliente_id = auth.uid() OR transportista_id = auth.uid());

DROP POLICY IF EXISTS "Participante ve confirmaciones del bono" ON public.bonos_confirmaciones;
CREATE POLICY "Participante ve confirmaciones del bono"
  ON public.bonos_confirmaciones FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM public.bonos_energeticos b
      WHERE b.id = bonos_confirmaciones.bono_id
        AND (b.cliente_id = auth.uid() OR b.transportista_id = auth.uid())
    )
  );

REVOKE ALL ON TABLE public.bonos_energeticos FROM PUBLIC;
REVOKE ALL ON TABLE public.bonos_energeticos FROM anon;
REVOKE ALL ON TABLE public.bonos_confirmaciones FROM PUBLIC;
REVOKE ALL ON TABLE public.bonos_confirmaciones FROM anon;
GRANT SELECT ON TABLE public.bonos_energeticos TO authenticated;
GRANT SELECT ON TABLE public.bonos_confirmaciones TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.bonos_energeticos TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.bonos_confirmaciones TO service_role;

CREATE OR REPLACE FUNCTION public.intentar_validar_bono(p_reserva_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_bono public.bonos_energeticos%ROWTYPE;
  v_reserva public.reservas%ROWTYPE;
  v_confirmaciones integer;
BEGIN
  IF p_reserva_id IS NULL THEN
    RETURN;
  END IF;

  SELECT * INTO v_bono
  FROM public.bonos_energeticos
  WHERE reserva_id = p_reserva_id;

  IF NOT FOUND THEN
    RETURN;
  END IF;

  IF v_bono.estado IN ('validado', 'pagado', 'rechazado') THEN
    RETURN;
  END IF;

  IF v_bono.km IS NULL OR v_bono.km <= 0 OR v_bono.kwh IS NULL THEN
    RETURN;
  END IF;

  SELECT * INTO v_reserva
  FROM public.reservas
  WHERE id = p_reserva_id;

  IF NOT FOUND THEN
    RETURN;
  END IF;

  IF v_reserva.estado = 'cancelado' THEN
    UPDATE public.bonos_energeticos
    SET estado = 'rechazado',
        rechazado_motivo = 'viaje_cancelado',
        updated_at = NOW()
    WHERE id = v_bono.id
      AND estado = 'pendiente';
    RETURN;
  END IF;

  IF v_reserva.estado NOT IN ('entregado', 'liberado') THEN
    RETURN;
  END IF;

  IF EXISTS (
    SELECT 1
    FROM public.disputas d
    WHERE d.reserva_id = p_reserva_id
      AND d.estado = 'abierta'
  ) THEN
    RETURN;
  END IF;

  SELECT count(*) INTO v_confirmaciones
  FROM public.bonos_confirmaciones c
  WHERE c.bono_id = v_bono.id
    AND (
      (c.user_id = v_bono.cliente_id AND c.momento IN ('salida', 'llegada'))
      OR (c.user_id = v_bono.transportista_id AND c.momento IN ('salida', 'llegada'))
    );

  IF v_confirmaciones < 4 THEN
    RETURN;
  END IF;

  UPDATE public.bonos_energeticos
  SET estado = 'validado',
      validado_en = NOW(),
      rechazado_motivo = NULL,
      updated_at = NOW()
  WHERE id = v_bono.id
    AND estado = 'pendiente';
END;
$$;

REVOKE ALL ON FUNCTION public.intentar_validar_bono(uuid) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.intentar_validar_bono(uuid) FROM anon;
REVOKE ALL ON FUNCTION public.intentar_validar_bono(uuid) FROM authenticated;
GRANT EXECUTE ON FUNCTION public.intentar_validar_bono(uuid) TO service_role;

CREATE OR REPLACE FUNCTION public.bonos_al_cambiar_reserva()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.estado = 'cancelado' AND OLD.estado IS DISTINCT FROM 'cancelado' THEN
    UPDATE public.bonos_energeticos
    SET estado = 'rechazado',
        rechazado_motivo = 'viaje_cancelado',
        updated_at = NOW()
    WHERE reserva_id = NEW.id
      AND estado = 'pendiente';
  ELSIF NEW.estado IN ('entregado', 'liberado')
        AND OLD.estado IS DISTINCT FROM NEW.estado THEN
    PERFORM public.intentar_validar_bono(NEW.id);
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS bonos_al_cambiar_reserva ON public.reservas;
CREATE TRIGGER bonos_al_cambiar_reserva
  AFTER UPDATE OF estado ON public.reservas
  FOR EACH ROW
  EXECUTE FUNCTION public.bonos_al_cambiar_reserva();

CREATE OR REPLACE FUNCTION public.bonos_al_cerrar_disputa()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.estado IS DISTINCT FROM 'abierta'
     AND OLD.estado = 'abierta' THEN
    PERFORM public.intentar_validar_bono(NEW.reserva_id);
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS bonos_al_cerrar_disputa ON public.disputas;
CREATE TRIGGER bonos_al_cerrar_disputa
  AFTER UPDATE OF estado ON public.disputas
  FOR EACH ROW
  EXECUTE FUNCTION public.bonos_al_cerrar_disputa();

NOTIFY pgrst, 'reload schema';
