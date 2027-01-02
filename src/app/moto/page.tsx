import { ButtonLink } from "@/components/ui/Button";

const TITULO = "Viajar en moto";
const DESCRIPCION =
  "Busca un viaje publicado por un conductor y mira si el vehículo es una moto. Quien viaje detrás debe llevar casco.";

export const metadata = {
  title: TITULO,
  description: DESCRIPCION,
  alternates: {
    canonical: "/moto",
  },
  openGraph: {
    type: "website",
    locale: "es_ES",
    siteName: "Transporte Social",
    url: "/moto",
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

export default function MotoPage() {
  return (
    <div className="mx-auto max-w-3xl bg-white px-4 py-8 text-zinc-900">
      <h1 className="mb-6 text-center text-2xl font-bold sm:text-3xl">
        Viajar en moto
      </h1>

      <div className="mb-6 space-y-4 text-base leading-relaxed sm:text-lg">
        <p>
          También se pueden compartir viajes en moto. Busca un viaje publicado
          por un conductor, por carretera o dentro de tu ciudad. La búsqueda no
          filtra por moto.
        </p>
        <p>
          Abre el viaje y mira el tipo de vehículo. Si es Moto, en ese viaje hay
          como máximo 1 plaza de acompañante y solo un bulto pequeño. Quien
          viaje detrás debe llevar casco.
        </p>
        <p>
          Si te encaja, reservas en ese viaje. Para reservar tienes que iniciar
          sesión.
        </p>
      </div>

      <div className="space-y-3">
        <ButtonLink href="/rutas" variant="primary" fullWidth>
          Buscar viajes por carretera
        </ButtonLink>
        <ButtonLink href="/ciudad" variant="secondary" fullWidth>
          Buscar rutas dentro de mi ciudad
        </ButtonLink>
      </div>
    </div>
  );
}
