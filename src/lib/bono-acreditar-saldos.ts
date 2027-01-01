import { createAdminClient } from "@/lib/supabase/admin";
import { bonosEurosEnabled } from "@/lib/bonos-euros-flag";

/**
 * Pasa a los saldos los euros ya anotados en cada bono.
 * Si la variable está apagada, no toca los saldos.
 */
export async function acreditarSaldosBonosSiActivo(): Promise<void> {
  if (!bonosEurosEnabled()) return;
  const admin = createAdminClient();
  if (!admin) return;

  const { data, error } = await admin
    .from("bonos_energeticos")
    .select("id")
    .in("estado", ["validado", "pagado"])
    .gt("bono_eur", 0)
    .is("acreditado_en", null)
    .limit(200);
  if (error) {
    if (!/acreditado_en|bono_eur|schema cache|does not exist/i.test(error.message)) {
      console.error("[bono] leer saldos pendientes", error.message);
    }
    return;
  }

  for (const fila of data ?? []) {
    const { error: errorRpc } = await admin.rpc("acreditar_saldos_bono", {
      p_bono_id: fila.id,
    });
    if (
      errorRpc &&
      !/acreditar_saldos_bono|schema cache|does not exist/i.test(errorRpc.message)
    ) {
      console.error("[bono] acreditar saldo", fila.id, errorRpc.message);
    }
  }
}
