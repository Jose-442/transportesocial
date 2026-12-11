import type { SupabaseClient } from "@supabase/supabase-js";
import { ADMIN_EMAILS, adminUserIdsConfigurados } from "@/lib/admin";

export async function idsUsuariosAdmin(
  admin: SupabaseClient
): Promise<string[]> {
  const configurados = adminUserIdsConfigurados();
  if (configurados.length > 0) return configurados;

  const ids = new Set<string>();
  try {
    const { data } = await admin.auth.admin.listUsers({
      page: 1,
      perPage: 1000,
    });
    for (const u of data?.users ?? []) {
      const email = u.email?.trim().toLowerCase();
      if (email && ADMIN_EMAILS.has(email)) ids.add(u.id);
    }
  } catch (err) {
    console.error("[admin] listar ids", err);
  }
  return [...ids];
}
