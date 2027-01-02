import { ButtonLink } from "@/components/ui/Button";

const TITULO = "Publica tu viaje y gana dinero";
const DESCRIPCION =
  "Publica un viaje que ya tenías previsto y gana dinero compartiendo plazas o espacio libre.";

export const metadata = {
  title: TITULO,
  description: DESCRIPCION,
  alternates: {
    canonical: "/conductores",
  },
  openGraph: {
    type: "website",
    locale: "es_ES",
    siteName: "Transporte Social",
    url: "/conductores",
    title: `${TITULO} · Transporte Social`,
    description: DESCRIPCION,
    images: [
      {
        url: "/brand/logo.png",
        width: 523,
        height: 523,
        alt: "Transporte Social",
      },
    ],
  },
  twitter: {
    card: "summary",
    title: `${TITULO} · Transporte Social`,
    description: DESCRIPCION,
    images: ["/brand/logo.png"],
  },
};

export default function ConductoresPage() {
  return (
    <div className="mx-auto max-w-3xl bg-white px-4 py-8 text-zinc-900">
      <h1 className="mb-6 text-center text-2xl font-bold sm:text-3xl">
        Publica tu viaje y gana dinero
      </h1>

      <div className="mb-6 space-y-4 text-base leading-relaxed sm:text-lg">
        <p>
          Si ya vas a hacer un viaje y te sobran plazas o espacio, puedes
          publicarlo en Transporte Social y ganar dinero. Vale para cualquier
          conductor, particular o profesional.
        </p>
        <p>
          El conductor ya tenía previsto hacer ese viaje. No se trata de aceptar
          un encargo para salir a buscar a nadie.
        </p>
      </div>

      <h2 className="mb-3 text-lg font-semibold">Qué puedes ofrecer</h2>
      <p className="mb-6 text-base leading-relaxed text-zinc-700 sm:text-lg">
        Según tu vehículo, puedes ofrecer plazas, bulto, sobre o llevar mascota
        si tú lo permites. En moto, como máximo 1 plaza y un bulto pequeño.
      </p>

      <h2 className="mb-3 text-lg font-semibold">Cómo se publica</h2>
      <p className="mb-6 text-base leading-relaxed text-zinc-700 sm:text-lg">
        Creas tu cuenta, pones los datos del vehículo y publicas el viaje.
        Publicar es gratis. También lo es buscar.
      </p>

      <h2 className="mb-3 text-lg font-semibold">Cómo ganas dinero</h2>
      <p className="mb-6 text-base leading-relaxed text-zinc-700 sm:text-lg">
        Quien reserva paga por adelantado. El importe queda retenido hasta
        confirmar que el viaje o el porte ha salido bien. Después se te libera,
        menos la comisión del 18 %. Ese dinero no lo habrías cobrado si no
        hubieras publicado el viaje.
      </p>

      <ButtonLink href="/rutas/nueva" variant="primary" fullWidth>
        PUBLICA TU VIAJE
      </ButtonLink>
    </div>
  );
}
