"use server";

import { getAdminDb, requireAdminUser } from "@/lib/admin/require-admin";
import { NOMBRE_USUARIO_ELIMINADO } from "@/lib/cuenta/ejecutar-eliminacion-usuario";
import { cerrarRutasActivasPasadas } from "@/lib/rutas/cerrar-activas-pasadas";

export type AdminNavCounts = {
  disputas: number;
  mensajesUsuarios: number;
  reservas: number;
  anuncios: number;
  usuarios: number;
  pagos: number;
};

const VACIOS: AdminNavCounts = {
  disputas: 0,
  mensajesUsuarios: 0,
  reservas: 0,
  anuncios: 0,
  usuarios: 0,
  pagos: 0,
};

/** Números del menú admin (vistazo sin entrar en cada sección). */
export async function loadAdminNavCounts(): Promise<AdminNavCounts> {
  await requireAdminUser();
  const admin = getAdminDb();
  if (!admin) return VACIOS;

  await cerrarRutasActivasPasadas(admin);

  const [
    disputas,
    mensajesAutores,
    reservas,
    anuncios,
    usuarios,
    pagos,
  ] = await Promise.all([
    admin.from("disputas").select("id", { count: "exact", head: true }),
    admin.from("mensajes_web").select("user_id"),
    admin.from("reservas").select("id", { count: "exact", head: true }),
    admin
      .from("rutas_conductores")
      .select("id", { count: "exact", head: true })
      .eq("estado", "activa"),
    admin
      .from("profiles")
      .select("id", { count: "exact", head: true })
      .or(
        `display_name.is.null,display_name.neq.${NOMBRE_USUARIO_ELIMINADO}`
      ),
    admin.from("transacciones").select("id", { count: "exact", head: true }),
  ]);

  const usuariosMensajes = new Set(
    (mensajesAutores.data ?? [])
      .map((r) => r.user_id as string | null)
      .filter((id): id is string => Boolean(id))
  ).size;

  if (mensajesAutores.error) {
    console.error("[admin-nav-mensajes]", mensajesAutores.error.message);
  }

  return {
    disputas: disputas.count ?? 0,
    mensajesUsuarios: usuariosMensajes,
    reservas: reservas.count ?? 0,
    anuncios: anuncios.count ?? 0,
    usuarios: usuarios.count ?? 0,
    pagos: pagos.count ?? 0,
  };
}
