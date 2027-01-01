/** JSON-LD aprobado para las seis páginas públicas. Solo texto visible. */

const SITIO = "https://www.transportesocial.es";
const ID_ORGANIZACION = `${SITIO}/#organization`;
const ID_WEB = `${SITIO}/#website`;

export const JSON_LD_PORTADA = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": ID_ORGANIZACION,
      name: "Transporte Social",
      url: `${SITIO}/`,
      logo: `${SITIO}/brand/logo.png`,
      slogan: "La red española de viajes",
    },
    {
      "@type": "WebSite",
      "@id": ID_WEB,
      name: "Transporte Social",
      url: `${SITIO}/`,
      inLanguage: "es",
      publisher: { "@id": ID_ORGANIZACION },
    },
    {
      "@type": "WebPage",
      "@id": `${SITIO}/#webpage`,
      url: `${SITIO}/`,
      name: "Comparte tu viaje. Y con bultos y mascotas. y también en moto",
      description:
        "Conectamos conductores fiables con quienes necesitan viajar, enviar un paquete o desplazarse con su mascota compartiendo ruta.",
      inLanguage: "es",
      isPartOf: { "@id": ID_WEB },
      about: { "@id": ID_ORGANIZACION },
    },
  ],
} as const;

export const JSON_LD_QUIENES_SOMOS = {
  "@context": "https://schema.org",
  "@type": "AboutPage",
  "@id": `${SITIO}/quienes-somos#webpage`,
  url: `${SITIO}/quienes-somos`,
  name: "Quiénes somos y cómo funcionamos",
  description:
    "Somos una plataforma que pone en contacto a quien necesita viajar, enviar un bulto o ir con su mascota con un conductor que ya tenía previsto hacer ese viaje y tiene sitio libre.",
  inLanguage: "es",
  isPartOf: { "@id": ID_WEB },
  about: { "@id": ID_ORGANIZACION },
} as const;

export const JSON_LD_TERMINOS = {
  "@context": "https://schema.org",
  "@type": "WebPage",
  "@id": `${SITIO}/terminos#webpage`,
  url: `${SITIO}/terminos`,
  name: "Términos y privacidad",
  description:
    "Términos y Condiciones Generales de Uso y Contratación de Transporte Social",
  dateModified: "2026-11-20",
  inLanguage: "es",
  isPartOf: { "@id": ID_WEB },
  publisher: { "@id": ID_ORGANIZACION },
} as const;

export const JSON_LD_RUTAS = {
  "@context": "https://schema.org",
  "@type": "WebPage",
  "@id": `${SITIO}/rutas#webpage`,
  url: `${SITIO}/rutas`,
  name: "Buscar viajes propuestos por conductores",
  inLanguage: "es",
  isPartOf: { "@id": ID_WEB },
} as const;

export const JSON_LD_CIUDAD = {
  "@context": "https://schema.org",
  "@type": "WebPage",
  "@id": `${SITIO}/ciudad#webpage`,
  url: `${SITIO}/ciudad`,
  name: "Buscar trayecto en mi ciudad",
  description: "Eliges barrio o polígono. La calle se concreta en el chat.",
  inLanguage: "es",
  isPartOf: { "@id": ID_WEB },
} as const;

export const JSON_LD_BULTOS = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebPage",
      "@id": `${SITIO}/bultos#webpage`,
      url: `${SITIO}/bultos`,
      name: "El porte va en el viaje del conductor",
      description:
        "Quien necesita una plaza, un bulto o llevar una mascota no publica un anuncio. Buscas el viaje que ya publicó un conductor y reservas ahí.",
      inLanguage: "es",
      isPartOf: { "@id": ID_WEB },
      about: { "@id": `${SITIO}/bultos#service` },
    },
    {
      "@type": "Service",
      "@id": `${SITIO}/bultos#service`,
      name: "El porte va en el viaje del conductor",
      description:
        "Quien necesita una plaza, un bulto o llevar una mascota no publica un anuncio. Buscas el viaje que ya publicó un conductor y reservas ahí.",
      provider: { "@id": ID_ORGANIZACION },
    },
  ],
} as const;
