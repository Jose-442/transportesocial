import { ButtonLink } from "@/components/ui/Button";

const TITULO = "Viajar con mascota";
const DESCRIPCION =
  "Busca un viaje publicado por un conductor y mira si lleva mascotas. La búsqueda no filtra por mascotas.";

export const metadata = {
  title: TITULO,
  description: DESCRIPCION,
  alternates: {
    canonical: "/mascotas",
  },
  openGraph: {
    type: "website",
    locale: "es_ES",
    siteName: "Transporte Social",
    url: "/mascotas",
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

export default function MascotasPage() {
  return (
    <div className="mx-auto max-w-3xl bg-white px-4 py-8 text-zinc-900">
      <h1 className="mb-6 text-center text-2xl font-bold sm:text-3xl">
        Viajar con mascota
      </h1>

      <div className="mb-6 space-y-4 text-base leading-relaxed sm:text-lg">
        <p>
          Busca un viaje publicado por un conductor, por carretera o dentro de
          tu ciudad. La búsqueda no filtra por mascotas: hay que comprobarlo en
          el listado y en la ficha del viaje.
        </p>
        <p>
          Si el conductor las acepta, en el listado sale «SÍ LLEVO MASCOTAS». En
          la ficha del viaje se ve si admite mascotas: sí, acompañadas y según
          la normativa de la DGT, o no.
        </p>
        <p>
          Si el viaje las admite, reservas ahí. Para reservar tienes que
          iniciar sesión.
        </p>
        <p>
          Si no hay viaje, el aviso es opcional: puedes pedir que te avisen
          cuando un conductor publique esa ruta.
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
