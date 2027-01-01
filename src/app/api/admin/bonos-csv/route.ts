import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { isAdminUser } from "@/lib/admin";
import { eurosBonoCuenta } from "@/lib/bono-energetico";

function csvCelda(valor: unknown): string {
  const texto = valor == null ? "" : String(valor);
  if (/[",\n;]/.test(texto)) return `"${texto.replace(/"/g, '""')}"`;
  return texto;
}

export async function GET() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user || !isAdminUser(user)) {
    return NextResponse.json({ error: "No autorizado." }, { status: 401 });
  }

  const admin = createAdminClient();
  if (!admin) {
    return NextResponse.json({ error: "Servidor no configurado." }, { status: 500 });
  }

  const consulta = await admin
    .from("bonos_energeticos")
    .select(
      "reserva_id, cliente_id, transportista_id, origen, destino, km, kwh, bono_eur, num_pasajeros, vehiculo_tipo, cae_oficial_posible, estado, validado_en"
    )
    .eq("estado", "validado")
    .order("validado_en", { ascending: true });
  const { data, error } = consulta.error
    ? await admin
        .from("bonos_energeticos")
        .select(
          "reserva_id, cliente_id, transportista_id, origen, destino, km, kwh, num_pasajeros, vehiculo_tipo, cae_oficial_posible, estado, validado_en"
        )
        .eq("estado", "validado")
        .order("validado_en", { ascending: true })
    : consulta;

  if (error) {
    return NextResponse.json(
      { error: "Falta aplicar el SQL 108 en Supabase." },
      { status: 503 }
    );
  }

  const cabecera = [
    "reserva_id",
    "cliente_id",
    "transportista_id",
    "origen",
    "destino",
    "km",
    "kwh",
    "bono_eur",
    "num_pasajeros",
    "vehiculo_tipo",
    "cae_oficial_posible",
    "estado",
    "validado_en",
  ];
  const lineas = [cabecera.join(";")];
  for (const fila of data ?? []) {
    const registro = fila as Record<string, unknown>;
    if (Number(registro.bono_eur ?? 0) < 0.01) {
      registro.bono_eur = eurosBonoCuenta({
        km: registro.km == null ? null : Number(registro.km),
        vehiculoTipo:
          typeof registro.vehiculo_tipo === "string" ? registro.vehiculo_tipo : null,
        origen: String(registro.origen ?? ""),
        destino: String(registro.destino ?? ""),
      });
    }
    lineas.push(cabecera.map((clave) => csvCelda(registro[clave])).join(";"));
  }

  return new NextResponse(lineas.join("\n"), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="bonos-validados.csv"',
    },
  });
}
