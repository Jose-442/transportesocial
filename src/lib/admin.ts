import { LEGAL_TITULAR } from "@/lib/legal-info";

export const ADMIN_EMAILS = new Set([
  LEGAL_TITULAR.email.toLowerCase(),
  "randyroad@hotmail.es",
]);

export function adminUserIdsConfigurados(): string[] {
  return (process.env.ADMIN_USER_IDS ?? "")
    .split(",")
    .map((id) => id.trim())
    .filter(Boolean);
}

export function isAdminUser(user: {
  id: string;
  email?: string | null;
}): boolean {
  // Con ADMIN_USER_IDS puesto en Vercel, solo cuentan esas cuentas: el correo no
  // basta (tras vaciar la web, cualquiera podría registrarse con ese correo).
  const configured = adminUserIdsConfigurados();
  if (configured.length > 0) {
    return configured.includes(user.id);
  }
  const email = user.email?.trim().toLowerCase();
  return Boolean(email && ADMIN_EMAILS.has(email));
}
