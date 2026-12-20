-- 101: El chat también tapa «negociamos fuera» / hablar fuera de la web.
-- Pegar en Supabase SQL y Run (sustituye la función del 096).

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
    '[[:<:]](?:whatsapp|wsp+|wasap|telegram|discord|tel[eé]fono|m[oó]vil|ll[aá]mame|instagram|insta|correo|email|gmail|bizum|bizúm|paypal|pay[[:space:]]*pal|revolut|western[[:space:]]+union|en[[:space:]]+efectivo|en[[:space:]]+mano|fuera[[:space:]]+de[[:space:]]+la[[:space:]]+(?:app|web|plataforma)|por[[:space:]]+tu[[:space:]]+cuenta)[[:>:]]',
    v_mascara,
    'gi'
  );
  -- Negociar / hablar / quedar / pagar fuera (sin WhatsApp).
  v_filtrado := regexp_replace(
    v_filtrado,
    '[[:<:]](?:negoci(?:amos|ar|emos)|nagociamos|habl(?:amos|ar|emos)|qued(?:amos|ar|emos)|lo[[:space:]]+(?:hacemos|hago|haces|hagamos)|pag(?:o|amos|ar))[[:space:]]+fuera[[:>:]]|[[:<:]]por[[:space:]]+fuera[[:>:]]|[[:<:]]fuera[[:space:]]+de[[:space:]]+(?:aqu[ií]|esto)[[:>:]]',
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

NOTIFY pgrst, 'reload schema';
