import { Suspense } from "react";
import { NuevaRutaForm } from "@/components/rutas/NuevaRutaForm";
import { requirePublicationAccess } from "@/actions/publication-fee";
import {
  iniciarOnboardingStripeConnect,
  sincronizarStripeConnectUsuario,
} from "@/actions/stripe-connect";
import { createClient } from "@/lib/supabase/server";
import { getOrCreateProfile } from "@/lib/profile";
import { identidadListaParaPagar } from "@/lib/identidad-pago";
import {
  ERROR_BICI_SOLO_CIUDAD,
  perfilVehiculoIncompleto,
} from "@/lib/vehiculo";
import { ButtonLink } from "@/components/ui/Button";
import { cargarRutaParaRepetir } from "@/lib/rutas/repetir-ruta";
import { hrefVehiculoAntesDePublicar } from "@/lib/cuenta-volver";
import type { NuevaRutaDraft } from "@/lib/form-draft";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";
export const metadata = { title: "Conductor, publica tu ruta" };

export default async function NuevaRutaPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePublicationAccess("/rutas/nueva");

  const params = await searchParams;
  const desdeParam = Array.isArray(params.desde) ? params.desde[0] : params.desde;
  const desdeVehiculo = desdeParam === "vehiculo";
  const connectParam = Array.isArray(params.connect)
    ? params.connect[0]
    : params.connect;
  const repetirParam = Array.isArray(params.repetir)
    ? params.repetir[0]
    : params.repetir;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  let mostrarAvisoIdentidad = false;
  let mostrarAvisoVehiculo = false;
  let identidadInicial = { phone: "", documento_identidad: "" };
  let bancoListo = false;
  let bancoAccountId: string | null = null;
  let tipoVehiculo: string | null = null;
  let repetirInicial: NuevaRutaDraft | null = null;
  if (user) {
    if (repetirParam) {
      repetirInicial = await cargarRutaParaRepetir(
        supabase,
        repetirParam,
        user.id
      );
    }
    if (connectParam === "refresh") {
      await sincronizarStripeConnectUsuario(user.id);
      const reabrir = await iniciarOnboardingStripeConnect({
        returnPath: "/rutas/nueva",
      });
      if (reabrir.url) redirect(reabrir.url);
    } else if (connectParam === "return") {
      await sincronizarStripeConnectUsuario(user.id);
      redirect("/rutas/nueva?vuelta_banco=1");
    }
    const profileResult = await getOrCreateProfile(supabase, user);
    if (profileResult.profile) {
      const profile = profileResult.profile;
      mostrarAvisoIdentidad = !identidadListaParaPagar(profile).ok;
      mostrarAvisoVehiculo = perfilVehiculoIncompleto(profile);
      identidadInicial = {
        phone: profile.phone ?? "",
        documento_identidad: profile.documento_identidad ?? "",
      };
      bancoListo = Boolean(profile.stripe_connect_payouts_enabled);
      bancoAccountId = profile.stripe_connect_account_id ?? null;
      tipoVehiculo = profile.vehiculo_tipo ?? null;
      if (mostrarAvisoVehiculo) {
        redirect(hrefVehiculoAntesDePublicar("/rutas/nueva", repetirParam));
      }
    }
  }

  if (tipoVehiculo === "bici") {
    return (
      <div className="space-y-3">
        <p className="text-base text-zinc-800">{ERROR_BICI_SOLO_CIUDAD}</p>
        <ButtonLink href="/ciudad/nueva" fullWidth>
          Publicar ruta dentro de mi ciudad
        </ButtonLink>
      </div>
    );
  }

  return (
    <Suspense fallback={<p className="text-sm text-zinc-500">Cargando…</p>}>
    <NuevaRutaForm
        mostrarAvisoIdentidad={mostrarAvisoIdentidad}
        identidadInicial={identidadInicial}
        mostrarAvisoVehiculo={mostrarAvisoVehiculo}
        desdeVehiculo={desdeVehiculo}
        bancoListo={bancoListo}
        bancoAccountId={bancoAccountId}
        tipoVehiculo={tipoVehiculo}
        repetirInicial={repetirInicial}
      />
    </Suspense>
  );
}
