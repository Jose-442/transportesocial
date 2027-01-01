-- 110: Los euros se anotan en cada bono, pero no entran en los saldos
-- hasta que la web llame a acreditar_saldos_bono.
-- El cálculo de euros_bono_cuenta no cambia.
-- Supabase → SQL Editor → pega TODO este archivo → Run.

CREATE OR REPLACE FUNCTION public.acreditar_bono_validado(p_bono_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_bono public.bonos_energeticos%ROWTYPE;
  v_eur numeric;
BEGIN
  SELECT * INTO v_bono
  FROM public.bonos_energeticos
  WHERE id = p_bono_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RETURN;
  END IF;
  IF v_bono.estado NOT IN ('validado', 'pagado') THEN
    RETURN;
  END IF;

  v_eur := public.euros_bono_cuenta(
    v_bono.km,
    v_bono.vehiculo_tipo,
    v_bono.origen,
    v_bono.destino
  );

  UPDATE public.bonos_energeticos
  SET bono_eur = v_eur,
      updated_at = NOW()
  WHERE id = v_bono.id;
END;
$$;

CREATE OR REPLACE FUNCTION public.acreditar_saldos_bono(p_bono_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_bono public.bonos_energeticos%ROWTYPE;
BEGIN
  SELECT * INTO v_bono
  FROM public.bonos_energeticos
  WHERE id = p_bono_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RETURN;
  END IF;
  IF v_bono.estado NOT IN ('validado', 'pagado') THEN
    RETURN;
  END IF;
  IF v_bono.acreditado_en IS NOT NULL THEN
    RETURN;
  END IF;
  IF coalesce(v_bono.bono_eur, 0) <= 0 THEN
    UPDATE public.bonos_energeticos
    SET acreditado_en = NOW(),
        updated_at = NOW()
    WHERE id = v_bono.id
      AND acreditado_en IS NULL;
    RETURN;
  END IF;

  UPDATE public.bonos_energeticos
  SET acreditado_en = NOW(),
      updated_at = NOW()
  WHERE id = v_bono.id
    AND acreditado_en IS NULL;

  IF NOT FOUND THEN
    RETURN;
  END IF;

  UPDATE public.profiles
  SET bono_descuento_eur = round((coalesce(bono_descuento_eur, 0) + v_bono.bono_eur)::numeric, 2),
      updated_at = NOW()
  WHERE id = v_bono.cliente_id;

  UPDATE public.profiles
  SET bono_conductor_eur = round((coalesce(bono_conductor_eur, 0) + v_bono.bono_eur)::numeric, 2),
      updated_at = NOW()
  WHERE id = v_bono.transportista_id;
END;
$$;

REVOKE ALL ON FUNCTION public.acreditar_bono_validado(uuid) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.acreditar_bono_validado(uuid) FROM anon;
REVOKE ALL ON FUNCTION public.acreditar_bono_validado(uuid) FROM authenticated;
GRANT EXECUTE ON FUNCTION public.acreditar_bono_validado(uuid) TO service_role;

REVOKE ALL ON FUNCTION public.acreditar_saldos_bono(uuid) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.acreditar_saldos_bono(uuid) FROM anon;
REVOKE ALL ON FUNCTION public.acreditar_saldos_bono(uuid) FROM authenticated;
GRANT EXECUTE ON FUNCTION public.acreditar_saldos_bono(uuid) TO service_role;

-- Anota los euros de los viajes ya validados, sin tocar saldos.
DO $$
DECLARE
  v_id uuid;
BEGIN
  FOR v_id IN
    SELECT id
    FROM public.bonos_energeticos
    WHERE estado IN ('validado', 'pagado')
  LOOP
    PERFORM public.acreditar_bono_validado(v_id);
  END LOOP;
END;
$$;

NOTIFY pgrst, 'reload schema';
