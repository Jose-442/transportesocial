import { redirect } from "next/navigation";
import Link from "next/link";
import { Card } from "@/components/ui/Card";
import { ButtonLink } from "@/components/ui/Button";
import { CerrarSesionButton } from "@/components/cuenta/CerrarSesionButton";
import { createClient } from "@/lib/supabase/server";
import { isAdminUser } from "@/lib/admin";
import { getOrCreateProfile } from "@/lib/profile";
import { ProfilePhotoEditor } from "@/components/profile/ProfilePhotoEditor";
import { AceptacionAutomaticaToggle } from "@/components/reservas/AceptacionAutomaticaToggle";
import { CuentaAvisosPedidos } from "@/components/cuenta/CuentaAvisosPedidos";
import { CuentaMisViajes } from "@/components/cuenta/CuentaMisViajes";
import { ScrollAMisViajes } from "@/components/cuenta/ScrollAMisViajes";
import { CuentaPagos } from "@/components/cuenta/CuentaPagos";
import { CuentaBonosEnergeticos } from "@/components/cuenta/CuentaBonosEnergeticos";
import { CuentaPrivacidadSection } from "@/components/cuenta/CuentaPrivacidadSection";
import { EditarSobreTiForm } from "@/components/cuenta/EditarSobreTiForm";
import { EditarIdentidadForm } from "@/components/cuenta/EditarIdentidadForm";
import { EditarVehiculoForm } from "@/components/cuenta/EditarVehiculoForm";
import { StripeConnectSection } from "@/components/cuenta/StripeConnectSection";
import { NotificationBell } from "@/components/notifications/NotificationBell";
import {
  iniciarOnboardingStripeConnect,
  sincronizarStripeConnectUsuario,
} from "@/actions/stripe-connect";
import { parseCuentaVolver, hrefTrasGuardarVehiculo } from "@/lib/cuenta-volver";
import { plazasMaximasVehiculo } from "@/lib/vehiculo";

export const metadata = { title: "Mi cuenta" };

export default async function CuentaPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const volverTrasVehiculo = parseCuentaVolver(params.volver);
  const perfilParam = Array.isArray(params.perfil)
    ? params.perfil[0]
    : params.perfil;
  const vieneDePublicar =
    volverTrasVehiculo === "/ciudad/nueva" ||
    volverTrasVehiculo === "/rutas/nueva" ||
    Boolean(volverTrasVehiculo?.startsWith("/rutas/nueva?"));
  const verPerfilDesdePublicar = vieneDePublicar && perfilParam === "1";

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    let vuelta = "/cuenta";
    if (volverTrasVehiculo) {
      vuelta = `/cuenta?volver=${encodeURIComponent(volverTrasVehiculo)}`;
      if (verPerfilDesdePublicar) vuelta += "&perfil=1";
    }
    redirect(`/login?redirect=${encodeURIComponent(vuelta)}`);
  }

  const connectParam =
    typeof params.connect === "string" ? params.connect : undefined;
  if (connectParam === "refresh") {
    try {
      await sincronizarStripeConnectUsuario(user.id);
      const reabrir = await iniciarOnboardingStripeConnect({
        returnPath: "/cuenta",
      });
      if (reabrir.url) redirect(reabrir.url);
    } catch (err) {
      console.error("[cuenta connect refresh]", err);
    }
    redirect("/cuenta");
  }
  if (connectParam === "return") {
    try {
      await sincronizarStripeConnectUsuario(user.id);
    } catch (err) {
      console.error("[cuenta connect return]", err);
    }
    redirect("/cuenta?vuelta_banco=1");
  }

  const result = await getOrCreateProfile(supabase, user);

  if (result.error || !result.profile) {
    return (
      <div className="space-y-4">
        <h1 className="text-2xl font-bold text-zinc-900">Mi cuenta</h1>
        <Card>
          <p className="text-sm text-red-700">
            {result.error ??
              "No se pudo cargar tu perfil. Intenta cerrar sesión y volver a entrar."}
          </p>
        </Card>
      </div>
    );
  }

  const profile = result.profile;
  const payoutsEnabled = Boolean(profile.stripe_connect_payouts_enabled);
  const perfilCompactPc = volverTrasVehiculo !== null;
  const plazasVehiculo = plazasMaximasVehiculo(profile.vehiculo_tipo);
  const hrefVehiculoPublicar = volverTrasVehiculo
    ? `/cuenta?volver=${encodeURIComponent(volverTrasVehiculo)}`
    : "/cuenta";
  const hrefPerfilPublicar = `${hrefVehiculoPublicar}&perfil=1`;

  if (vieneDePublicar && !verPerfilDesdePublicar) {
    return (
      <div className="space-y-3">
        <div id="vehiculo" className="scroll-mt-2">
          <Card className="space-y-3">
            <div>
              <h2 className="font-semibold text-zinc-900">Mi vehículo</h2>
              <p className="mt-1 text-sm text-zinc-600 md:text-base">
                Obligatorio para anunciar un viaje.
              </p>
              {plazasVehiculo === 1 && (
                <p className="mt-2 text-base text-zinc-600">
                  En cada viaje solo puedes ofrecer 1 plaza.
                </p>
              )}
            </div>
            <EditarVehiculoForm
              vehiculoInicial={profile}
              volverTrasGuardar={
                volverTrasVehiculo
                  ? hrefTrasGuardarVehiculo(volverTrasVehiculo)
                  : null
              }
            />
          </Card>
        </div>
        <div className="rounded-xl bg-zinc-50 px-3 py-2.5">
          <p className="text-base text-emerald-800">
            Completar también los datos de tu perfil da confianza a tu viaje.
            (Opcional)
          </p>
          <ButtonLink
            href={hrefPerfilPublicar}
            variant="secondary"
            className="mt-2"
          >
            Datos del perfil
          </ButtonLink>
        </div>
      </div>
    );
  }

  if (verPerfilDesdePublicar) {
    return (
      <div className="space-y-3">
        <Card className="relative space-y-2 p-4">
          <div className="absolute right-2 top-2 z-10 sm:right-4 sm:top-4">
            <NotificationBell />
          </div>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
            <ProfilePhotoEditor
              userId={user.id}
              displayName={profile.display_name}
              avatarUrl={profile.avatar_url}
            />
            <div className="flex-1 pt-1">
              <p className="text-lg font-semibold text-zinc-900">
                {profile.display_name}
              </p>
              <p className="text-sm text-zinc-600">{user.email}</p>
              <p className="mt-2 text-xs text-zinc-500">
                JPG, PNG o WebP. Máx. 5 MB.
              </p>
            </div>
          </div>
          <EditarSobreTiForm
            sobreTiInicial={profile.sobre_ti}
            verPerfilHref={`/perfil/${user.id}`}
          />
        </Card>
        <ButtonLink href={hrefVehiculoPublicar} variant="secondary" fullWidth>
          Datos del vehículo
        </ButtonLink>
      </div>
    );
  }

  return (
    <div className={perfilCompactPc ? "space-y-2" : "space-y-4"}>
      <ScrollAMisViajes />
      {!perfilCompactPc && (
        <h1 className="text-2xl font-bold text-zinc-900">Mi cuenta</h1>
      )}

      {isAdminUser(user) && !perfilCompactPc && (
        <p className="text-sm">
          <Link
            href="/admin"
            className="font-semibold text-emerald-700 hover:text-emerald-800"
          >
            Panel de administración
          </Link>
        </p>
      )}

      <Card
        className={[
          "relative",
          perfilCompactPc
            ? "space-y-1.5 p-2 pt-2"
            : "space-y-2 p-4 md:space-y-4",
          perfilCompactPc && "md:space-y-2 md:p-3",
        ]
          .filter(Boolean)
          .join(" ")}
      >
        <div className="absolute right-2 top-2 z-10 sm:right-4 sm:top-4">
          <NotificationBell />
        </div>
        {!perfilCompactPc && (
          <h2 className="pr-12 font-semibold text-zinc-900">Mi perfil</h2>
        )}
        {perfilCompactPc ? (
          <div className="pr-10">
            <ProfilePhotoEditor
              userId={user.id}
              displayName={profile.display_name}
              avatarUrl={profile.avatar_url}
              nombreAlLado
            />
          </div>
        ) : (
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
            <ProfilePhotoEditor
              userId={user.id}
              displayName={profile.display_name}
              avatarUrl={profile.avatar_url}
            />
            <div className="flex-1 pt-1">
              <p className="text-lg font-semibold text-zinc-900">
                {profile.display_name}
              </p>
              {(profile.rating_cantidad ?? 0) > 0 && (
                <p className="text-sm text-amber-600">
                  ★ {Number(profile.rating_promedio).toFixed(1)} ·{" "}
                  <Link
                    href={`/perfil/${user.id}`}
                    className="font-medium text-emerald-700 hover:text-emerald-800"
                  >
                    {profile.rating_cantidad}{" "}
                    {profile.rating_cantidad === 1
                      ? "valoración"
                      : "valoraciones"}
                  </Link>
                </p>
              )}
              <p className="text-sm text-zinc-600">{user.email}</p>
              <p className="mt-2 text-xs text-zinc-500">
                JPG, PNG o WebP. Máx. 5 MB.
              </p>
            </div>
          </div>
        )}
        <EditarSobreTiForm
          sobreTiInicial={profile.sobre_ti}
          verPerfilHref={`/perfil/${user.id}`}
          compactPc={perfilCompactPc}
        />
      </Card>

      <div id="vehiculo" className="scroll-mt-2">
        <Card className={perfilCompactPc ? "space-y-2 p-3" : "space-y-4"}>
          <div>
            <h2 className="font-semibold text-zinc-900">Mi vehículo</h2>
            <p className="mt-1 text-sm text-zinc-600 md:text-base">
              Obligatorio para anunciar un viaje.
            </p>
            {!perfilCompactPc && plazasVehiculo === 1 && (
              <p className="mt-2 text-base text-zinc-600">
                En cada viaje solo puedes ofrecer 1 plaza.
              </p>
            )}
          </div>
          <EditarVehiculoForm
            vehiculoInicial={profile}
            volverTrasGuardar={
              volverTrasVehiculo
                ? hrefTrasGuardarVehiculo(volverTrasVehiculo)
                : null
            }
          />
        </Card>
      </div>

      <Card id="identidad" className="scroll-mt-4 space-y-3">
        <div>
          <h2 className="font-semibold text-zinc-900">Identidad</h2>
          <p className="mt-1 text-sm text-zinc-600">
            Tus datos son 100% privados, nunca serán visibles. Verificamos tu
            DNI y teléf. para garantizar la seguridad y confianza de toda la
            comunidad.
          </p>
        </div>
        <EditarIdentidadForm
          inicial={{
            phone: profile.phone,
            documento_identidad: profile.documento_identidad,
          }}
        />
      </Card>

      <CuentaAvisosPedidos userId={user.id} />

      <CuentaMisViajes userId={user.id} />

      <CuentaBonosEnergeticos userId={user.id} />

      <CuentaPagos userId={user.id} />

      <Card className="space-y-3">
        <h2 className="font-semibold text-zinc-900">Preferencias de conductor</h2>
        <AceptacionAutomaticaToggle
          inicial={profile.aceptacion_automatica ?? false}
        />
        <StripeConnectSection
          payoutsEnabled={payoutsEnabled}
          accountId={profile.stripe_connect_account_id ?? null}
        />
        {(profile.saldo_acumulado ?? 0) !== 0 && (
          <p className="text-sm text-zinc-700">
            Saldo acumulado:{" "}
            <strong
              className={
                Number(profile.saldo_acumulado) < 0 ? "text-red-700" : undefined
              }
            >
              {new Intl.NumberFormat("es-ES", {
                style: "currency",
                currency: "EUR",
              }).format(Number(profile.saldo_acumulado))}
            </strong>
          </p>
        )}
        {(profile.saldo_acumulado ?? 0) < 0 && (
          <p className="text-xs text-red-700">
            Debes esta cantidad (comisión del banco por un rechazo o una reserva
            sin responder). Se descontará del siguiente viaje que cobres.
          </p>
        )}
        {(profile.saldo_acumulado ?? 0) > 0 && !payoutsEnabled && (
          <p className="text-xs text-zinc-500">
            Saldo pendiente de viajes completados; se acumula tras el plazo de
            reclamación. Conecta tu cuenta bancaria arriba para recibir pagos
            automáticamente.
          </p>
        )}
        {(profile.saldo_acumulado ?? 0) > 0 && payoutsEnabled && (
          <p className="text-xs text-zinc-500">
            Tienes saldo acumulado de viajes anteriores (por ejemplo si el banco
            no estaba listo o un envío falló). En el siguiente viaje cobrado se
            irá compensando; si no baja, avísanos.
          </p>
        )}
      </Card>

      <Card className="space-y-3">
        <h2 className="font-semibold text-zinc-900">Cuenta y privacidad</h2>
        <CuentaPrivacidadSection displayName={profile.display_name} />
      </Card>

      <div className="space-y-2">
        <p className="text-sm text-zinc-600">
          Si en alguna población de más de 25.000 habitantes que aparece en la
          app falta un barrio o polígono, o se llama de otra forma, por favor
          comunícalo.
        </p>
        <ButtonLink href="/cuenta/incidencias" fullWidth>
          Incidencias, mejoras y quejas
        </ButtonLink>
      </div>

      <CerrarSesionButton />

      <Link
        href="/cuenta/eliminar"
        className="inline-flex min-h-11 w-full items-center justify-center rounded-xl bg-red-600 px-4 text-sm font-semibold text-white hover:bg-red-700"
      >
        Eliminar mi cuenta
      </Link>
    </div>
  );
}
