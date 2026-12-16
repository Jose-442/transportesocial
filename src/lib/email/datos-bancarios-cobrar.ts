import { APP_NAME } from "@/lib/constants";
import { escaparHtml } from "./escapar";
import {
  getResendClient,
  getResendFromEmail,
  logResendError,
  logResendSkipped,
} from "./client";
import {
  MENSAJE_BANCO_PARA_COBRAR_TRAS_VIAJE,
  TITULO_BANCO_PARA_COBRAR,
} from "@/lib/stripe/conductor-cobro-mensajes";

export async function sendDatosBancariosCobrarEmail({
  to,
  displayName,
  cuentaUrl,
}: {
  to: string;
  displayName: string;
  cuentaUrl: string;
}) {
  const resend = getResendClient();
  if (!resend) {
    logResendSkipped("datos-bancarios-cobrar-email");
    return;
  }

  const nombre = displayName.trim() || "conductor";

  const { error } = await resend.emails.send({
    from: getResendFromEmail(),
    to,
    subject: `${TITULO_BANCO_PARA_COBRAR} — ${APP_NAME}`,
    text: `Hola ${nombre}, ${MENSAJE_BANCO_PARA_COBRAR_TRAS_VIAJE} Entra aquí: ${cuentaUrl}`,
    html: `<p>Hola ${escaparHtml(nombre)},</p>
<p>${escaparHtml(MENSAJE_BANCO_PARA_COBRAR_TRAS_VIAJE)}</p>
<p><a href="${cuentaUrl}" style="display:inline-block;padding:12px 20px;background:#059669;color:#fff;text-decoration:none;border-radius:12px;font-weight:600;">Conectar cuenta bancaria</a></p>
<p style="margin-top:16px;color:#71717a;font-size:14px;">Si el botón no funciona, copia este enlace: ${cuentaUrl}</p>
<p style="margin-top:24px;color:#71717a;font-size:14px;">Equipo ${APP_NAME}</p>`,
  });

  if (error) {
    logResendError("datos-bancarios-cobrar-email", error);
  }
}
