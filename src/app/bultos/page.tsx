import Link from "next/link";
import { JsonLd } from "@/components/seo/JsonLd";
import { Card } from "@/components/ui/Card";
import { JSON_LD_BULTOS } from "@/lib/json-ld";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Enviar bultos y sobres con conductores",
  description:
    "¿Necesitas enviar un bulto o un sobre? Deja un aviso y te notificaremos cuando un conductor publique un viaje compatible. El porte se reserva en el viaje del conductor.",
  alternates: {
    canonical: "/bultos",
  },
  openGraph: {
    type: "website",
    locale: "es_ES",
    siteName: "Transporte Social",
    url: "/bultos",
    title: "Enviar bultos y sobres con conductores · Transporte Social",
    description:
      "¿Necesitas enviar un bulto o un sobre? Deja un aviso y te notificaremos cuando un conductor publique un viaje compatible. El porte se reserva en el viaje del conductor.",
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
    title: "Enviar bultos y sobres con conductores · Transporte Social",
    description:
      "¿Necesitas enviar un bulto o un sobre? Deja un aviso y te notificaremos cuando un conductor publique un viaje compatible. El porte se reserva en el viaje del conductor.",
    images: ["/brand/logo.png"],
  },
};

export default function BultosPage() {
  return (
    <div className="space-y-4">
      <JsonLd data={JSON_LD_BULTOS} />
      <div>
        <h1 className="text-xl font-bold leading-snug text-zinc-900 sm:text-2xl">
          El porte va en el viaje del conductor
        </h1>
        <p className="mt-1 text-sm leading-snug text-zinc-600">
          Quien necesita una plaza, un bulto o llevar una mascota no publica un
          anuncio. Buscas el viaje que ya publicó un conductor y reservas ahí.
        </p>
      </div>
      <Card className="space-y-3">
        <Link
          href="/rutas"
          className="inline-flex min-h-11 items-center text-base font-semibold text-emerald-800"
        >
          Buscar viajes publicados por conductores
        </Link>
        <Link
          href="/bultos/nuevo"
          className="inline-flex min-h-11 items-center text-base font-semibold text-emerald-800"
        >
          Avisarme si un conductor hace esta ruta
        </Link>
      </Card>
    </div>
  );
}
