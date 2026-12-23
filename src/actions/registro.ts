"use server";

import { createClient } from "@/lib/supabase/server";
import { traducirErrorAuth } from "@/lib/auth-errors";
import {
  avisoEspacioContrasena,
  avisoMinimoContrasena,
} from "@/lib/contrasena";
import { sendWelcomeEmail } from "@/lib/email/welcome";

/** No dice si el email ya existe (así no se puede fisgar cuentas). */
const MENSAJE_REGISTRO_GENERICO =
  "No se ha podido completar el registro. Si ya tienes cuenta, entra o recupera la contraseña.";

export async function registrarUsuario(input: {
  email: string;
  password: string;
  displayName: string;
}) {
  const email = input.email.trim();
  const password = input.password;
  const displayName = input.displayName.trim();
  const espacio = avisoEspacioContrasena(password);
  if (espacio) return { error: espacio };

  const minimo = avisoMinimoContrasena(password);
  if (minimo) return { error: minimo };

  if (!email || !password || !displayName) {
    return { error: "Completa todos los campos obligatorios." };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { display_name: displayName },
    },
  });

  if (error) {
    const texto = error.message ?? "";
    if (/already|registered|exists|existe/i.test(texto)) {
      return { error: MENSAJE_REGISTRO_GENERICO };
    }
    return { error: traducirErrorAuth(texto) };
  }

  // Supabase a veces «crea» sin identities cuando el email ya estaba.
  if ((data.user?.identities ?? []).length === 0) {
    return { error: MENSAJE_REGISTRO_GENERICO };
  }

  if (!data.session) {
    return {
      error:
        "No se pudo iniciar sesión tras el registro. En Supabase, desactiva «Confirmar el correo electrónico» (Authentication → Providers → Email).",
    };
  }

  await sendWelcomeEmail({ to: email, displayName }).catch((err) => {
    console.error("[welcome-email]", err);
  });

  return { userId: data.user?.id ?? null };
}
