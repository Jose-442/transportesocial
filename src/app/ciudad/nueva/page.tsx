import { PublicarCiudadForm } from "@/components/ciudad/PublicarCiudadForm";
import { requirePublicationAccess } from "@/actions/publication-fee";
import {
  iniciarOnboardingStripeConnect,
  sincronizarStripeConnectUsuario,
} from "@/actions/stripe-connect";
import { createClient } from "@/lib/supabase/server";
import { identidadListaParaPagar } from "@/lib/identidad-pago";
import { getOrCreateProfile } from "@/lib/profile";
import { perfilVehiculoIncompleto } from "@/lib/vehiculo";
import { hrefVehiculoAntesDePublicar } from "@/lib/cuenta-volver";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export const metadata = { title: "Publicar trayecto en mi ciudad" };

export default async function NuevaCiudadPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePublicationAccess("/ciudad/nueva");

  const params = await searchParams;
  const connectParam = Array.isArray(params.connect)
    ? params.connect[0]
    : params.connect;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  let bancoListo = false;
  let bancoAccountId: string | null = null;
  let mostrarAvisoIdentidad = false;
  let identidadInicial = { phone: "", documento_identidad: "" };
  let tipoVehiculo: string | null = null;
  if (user) {
    if (connectParam === "refresh") {
      await sincronizarStripeConnectUsuario(user.id);
      const reabrir = await iniciarOnboardingStripeConnect({
        returnPath: "/ciudad/nueva",
      });
      if (reabrir.url) redirect(reabrir.url);
    } else if (connectParam === "return") {
      // Sincroniza y vuelve junto al bloque del banco (vuelta_banco=1).
      await sincronizarStripeConnectUsuario(user.id);
      redirect("/ciudad/nueva?vuelta_banco=1");
    }
    const profileResult = await getOrCreateProfile(supabase, user);
    if (profileResult.profile) {
      const profile = profileResult.profile;
      bancoListo = Boolean(profile.stripe_connect_payouts_enabled);
      bancoAccountId = profile.stripe_connect_account_id ?? null;
      mostrarAvisoIdentidad = !identidadListaParaPagar(profile).ok;
      identidadInicial = {
        phone: profile.phone ?? "",
        documento_identidad: profile.documento_identidad ?? "",
      };
      tipoVehiculo = profile.vehiculo_tipo ?? null;
      if (perfilVehiculoIncompleto(profile)) {
        redirect(hrefVehiculoAntesDePublicar("/ciudad/nueva"));
      }
    }
  }

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-bold leading-snug text-zinc-900 sm:text-2xl">
          Publicar trayecto en mi ciudad
        </h1>
        <p className="mt-1 text-sm text-zinc-600">
          Solo si ya ibas a hacer ese recorrido. Eliges barrio o polígono. La
          calle se concreta en el chat.
        </p>
      </div>
      <PublicarCiudadForm
        bancoListo={bancoListo}
        bancoAccountId={bancoAccountId}
        mostrarAvisoIdentidad={mostrarAvisoIdentidad}
        identidadInicial={identidadInicial}
        tipoVehiculo={tipoVehiculo}
      />
    </div>
  );
}
