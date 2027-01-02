import type { MetadataRoute } from "next";

const SITIO = "https://www.transportesocial.es";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: SITIO },
    { url: `${SITIO}/quienes-somos` },
    { url: `${SITIO}/terminos` },
    { url: `${SITIO}/rutas` },
    { url: `${SITIO}/ciudad` },
    { url: `${SITIO}/bultos` },
    { url: `${SITIO}/conductores` },
    { url: `${SITIO}/mascotas` },
    { url: `${SITIO}/moto` },
  ];
}
