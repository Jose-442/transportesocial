import Link from "next/link";
import { redirect } from "next/navigation";
import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { createClient } from "@/lib/supabase/server";
import { getOrCreateProfile } from "@/lib/profile";
import { ERROR_BICI_SOLO_CIUDAD } from "@/lib/vehiculo";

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

  const profileResult = await getOrCreateProfile(supabase, user);
  const esBici = profileResult.profile?.vehiculo_tipo === "bici";

  const params = await searchParams;
  const desdeVehiculo =
    (Array.isArray(params.desde) ? params.desde[0] : params.desde) ===
    "vehiculo";
  const q = desdeVehiculo ? "?desde=vehiculo" : "";

  return (
    <div className="mx-auto max-w-lg space-y-4">
      <h1 className="text-2xl font-bold text-zinc-900">
        ¿Qué quieres hacer?
      </h1>

      <Card className="space-y-3">
        {esBici ? (
          <p className="text-sm text-zinc-700">{ERROR_BICI_SOLO_CIUDAD}</p>
        ) : (
          <ButtonLink href={`/rutas/nueva${q}`} variant="primary" fullWidth>
            Publicar viaje de una localidad a otra
          </ButtonLink>
        )}
        <ButtonLink href={`/ciudad/nueva${q}`} variant="secondary" fullWidth>
          Publicar ruta dentro de mi ciudad
        </ButtonLink>
        <ButtonLink href="/cuenta" variant="ghost" fullWidth>
          Seguir con el registro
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
