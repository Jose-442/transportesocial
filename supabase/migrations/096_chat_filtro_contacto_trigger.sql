-- 096: El filtro de teléfonos/correos del chat también en la base de datos.
-- Así no se salta insertando mensajes a mano.
-- Supabase → SQL Editor → pega TODO → Run.

CREATE OR REPLACE FUNCTION public.chat_mensajes_filtrar_contacto()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_texto text := coalesce(NEW.cuerpo, '');
  v_mascara text := '[Información oculta por seguridad]';
  v_filtrado text;
BEGIN
  IF TG_OP = 'UPDATE' AND NEW.cuerpo IS NOT DISTINCT FROM OLD.cuerpo THEN
    RETURN NEW;
  END IF;

  v_filtrado := v_texto;
  -- Teléfonos (con o sin +34) y rachas largas de dígitos.
  v_filtrado := regexp_replace(
    v_filtrado,
    '(?:\+34[\s.\-]?)?(?:\d[\s.\-()]{0,2}){7,}\d',
    v_mascara,
    'gi'
  );
  -- Correos.
  v_filtrado := regexp_replace(
    v_filtrado,
    '[A-Za-z0-9._%+\-]+@[A-Za-z0-9.\-]+\.[A-Za-z]{2,}',
    v_mascara,
    'gi'
  );
  -- Enlaces.
  v_filtrado := regexp_replace(
    v_filtrado,
    '(?:https?://|www\.)\S+|[[:<:]](?:wa\.me|t\.me|discord\.gg)/\S+',
    v_mascara,
    'gi'
  );
  -- Palabras típicas de contacto / pago fuera.
  v_filtrado := regexp_replace(
    v_filtrado,
    '[[:<:]](?:whatsapp|wsp+|wasap|telegram|discord|tel[eé]fono|m[oó]vil|ll[aá]mame|instagram|insta|correo|email|gmail|bizum|bizúm|paypal|pay[[:space:]]*pal|revolut|western[[:space:]]+union|en[[:space:]]+efectivo|en[[:space:]]+mano)[[:>:]]',
    v_mascara,
    'gi'
  );

  IF v_filtrado IS DISTINCT FROM v_texto THEN
    -- Como en la web: si hay que ocultar, se oculta el mensaje entero.
    NEW.cuerpo := v_mascara;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_chat_mensajes_filtrar_contacto ON public.chat_mensajes;
CREATE TRIGGER trg_chat_mensajes_filtrar_contacto
  BEFORE INSERT OR UPDATE OF cuerpo ON public.chat_mensajes
  FOR EACH ROW
  EXECUTE FUNCTION public.chat_mensajes_filtrar_contacto();

NOTIFY pgrst, 'reload schema';
