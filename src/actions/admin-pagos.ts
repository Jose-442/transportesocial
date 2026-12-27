"use server";

import { getAdminDb, requireAdminUser } from "@/lib/admin/require-admin";

export type TransaccionAdminItem = {
  id: string;
  tipo: string;
  monto: number;
  estado_escrow: string;
  user_id: string;
  reserva_id: string | null;
  created_at: string;
};

export type AdminPagosResumen = {
  transacciones: TransaccionAdminItem[];
};

export async function loadAdminPagosResumen(): Promise<AdminPagosResumen> {
  await requireAdminUser();
  const admin = getAdminDb();
  if (!admin) {
    return { transacciones: [] };
  }

  const { data: transacciones } = await admin
    .from("transacciones")
    .select("id, tipo, monto, estado_escrow, user_id, reserva_id, created_at")
    .order("created_at", { ascending: false })
    .limit(50);

  return {
    transacciones: (transacciones ?? []).map((t) => ({
      id: t.id,
      tipo: t.tipo,
      monto: Number(t.monto),
      estado_escrow: t.estado_escrow,
      user_id: t.user_id,
      reserva_id: t.reserva_id,
      created_at: t.created_at,
    })),
  };
}
