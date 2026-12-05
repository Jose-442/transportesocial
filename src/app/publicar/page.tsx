import Link from "next/link";
import { redirect } from "next/navigation";
import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "¿Qué quieres hacer?" };

export default async function PublicarElegirPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login?redirect=/publicar");

  const params = await searchParams;
  const desdeVehiculo =
    (Array.isArray(params.desde) ? params.desde[0] : params.desde) ===
    "vehiculo";
  const q = desdeVehiculo ? "?desde=vehiculo" : "";

  return (
    <div className="mx-auto max-w-lg space-y-4">
      <div>
        <h1 className="text-2xl font-bold text-zinc-900">
          ¿Qué quieres hacer?
        </h1>
        <p className="mt-2 text-sm text-zinc-600">
          {desdeVehiculo
            ? "Ya tienes el vehículo. Elige si publicas un viaje o vuelves a tu cuenta."
            : "Elige el tipo de anuncio, o sigue sin publicar."}
        </p>
      </div>

      <Card className="space-y-3">
        <ButtonLink href={`/rutas/nueva${q}`} variant="primary" fullWidth>
          Publicar viaje de una localidad a otra
        </ButtonLink>
        <ButtonLink href={`/ciudad/nueva${q}`} variant="secondary" fullWidth>
          Publicar ruta dentro de mi municipio
        </ButtonLink>
        <ButtonLink href="/cuenta" variant="ghost" fullWidth>
          Ir a mi cuenta (sin publicar ahora)
        </ButtonLink>
      </Card>

      <p className="text-center text-sm text-zinc-500">
        <Link href="/" className="font-medium text-emerald-800 underline">
          Volver al inicio
        </Link>
      </p>
    </div>
  );
}
