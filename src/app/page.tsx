import type { Metadata } from "next";
import { JsonLd } from "@/components/seo/JsonLd";
import { ButtonLink } from "@/components/ui/Button";
import { BRAND } from "@/lib/brand";
import { JSON_LD_PORTADA } from "@/lib/json-ld";

export const metadata: Metadata = {
  title: {
    absolute:
      "Viajes compartidos, transporte de bultos y mascotas · Transporte Social",
  },
  description:
    "Comparte viajes por carretera o ciudad. Los conductores publican sus trayectos y puedes reservar plaza, enviar bultos, sobres o viajar con mascota cuando el conductor lo permita.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "es_ES",
    siteName: "Transporte Social",
    url: "/",
    title:
      "Viajes compartidos, transporte de bultos y mascotas · Transporte Social",
    description:
      "Comparte viajes por carretera o ciudad. Los conductores publican sus trayectos y puedes reservar plaza, enviar bultos, sobres o viajar con mascota cuando el conductor lo permita.",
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
    title:
      "Viajes compartidos, transporte de bultos y mascotas · Transporte Social",
    description:
      "Comparte viajes por carretera o ciudad. Los conductores publican sus trayectos y puedes reservar plaza, enviar bultos, sobres o viajar con mascota cuando el conductor lo permita.",
    images: ["/brand/logo.png"],
  },
};

/** Carretera en S: bordes y discontinua recortados dentro del asfalto. */
function IconoCarretera({ id }: { id: string }) {
  const pathId = `ts-road-path-${id}`;
  const maskId = `ts-road-mask-${id}`;
  return (
    <svg
      width="52"
      height="52"
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden
      className="portada-carretera-svg"
    >
      <defs>
        <path
          id={pathId}
          d="M32 4C50 14 50 26 32 36C14 46 14 54 32 60"
        />
        <mask
          id={maskId}
          maskUnits="userSpaceOnUse"
          x="0"
          y="0"
          width="64"
          height="64"
        >
          <use
            href={`#${pathId}`}
            stroke="#fff"
            strokeWidth="24"
            strokeLinecap="butt"
            fill="none"
          />
        </mask>
      </defs>
      {/* Asfalto oscuro: se ve en botón verde y en blanco */}
      <use
        href={`#${pathId}`}
        stroke="#022c22"
        strokeWidth="24"
        strokeLinecap="butt"
        fill="none"
      />
      <g mask={`url(#${maskId})`}>
        <path
          d="M23 4C41 14 41 26 23 36C5 46 5 54 23 60"
          stroke="#ecfdf5"
          strokeWidth="2.8"
          strokeLinecap="round"
          fill="none"
        />
        <path
          d="M41 4C59 14 59 26 41 36C23 46 23 54 41 60"
          stroke="#ecfdf5"
          strokeWidth="2.8"
          strokeLinecap="round"
          fill="none"
        />
        <use
          href={`#${pathId}`}
          stroke="#fff"
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeDasharray="5.5 4"
          fill="none"
        />
      </g>
    </svg>
  );
}

/**
 * Portada = mockup (diseno/mockup-portada-propuesta.html) con enlaces reales.
 */
export default async function HomePage() {
  return (
    <>
      <JsonLd data={JSON_LD_PORTADA} />
      <style
        dangerouslySetInnerHTML={{
          __html: `
            .portada-mock { background: #047857; }

            .portada-hero {
              display: grid;
              grid-template-columns: 1fr;
              gap: 24px;
              padding: 20px 16px 24px;
              /* Un poco más claro que antes (#065f46) */
              background: linear-gradient(145deg, #059669, #047857);
              color: #fff;
              overflow-x: hidden;
              max-width: 100%;
            }
            @media (min-width: 768px) {
              .portada-hero {
                grid-template-columns: 1fr 1.08fr;
                gap: 28px;
                padding: 16px 40px 0;
                align-items: stretch;
                /* Exacto la 1ª pantalla bajo la cabecera; la barra fija no tapa nada */
                height: calc(100dvh - 2.75rem);
                min-height: calc(100dvh - 2.75rem);
                max-height: calc(100dvh - 2.75rem);
                box-sizing: border-box;
                overflow: hidden;
              }
            }
            @media (min-width: 1280px) {
              .portada-hero {
                padding-left: 56px;
                padding-right: 56px;
              }
            }

            .portada-hero-izq {
              min-width: 0;
              display: flex;
              flex-direction: column;
            }
            @media (min-width: 768px) {
              .portada-hero-izq {
                align-self: start;
              }
            }

            .portada-red-espana {
              display: none;
            }
            .portada-red-espana-pc {
              display: none;
            }
            @media (min-width: 768px) {
              .portada-hero {
                position: relative;
              }
              .portada-red-espana {
                display: block;
                position: absolute;
                top: 16px;
                right: 40px;
                z-index: 3;
                margin: 0;
                white-space: nowrap;
                line-height: 1.2;
              }
              .portada-red-espana-pc {
                display: block;
                color: #fff;
                font-family: "Segoe UI", system-ui, sans-serif;
                font-weight: 700;
                font-size: calc(1.2rem + 2pt);
                white-space: nowrap;
              }
              .portada-red-espana svg {
                display: none;
              }
            }
            @media (min-width: 1280px) {
              .portada-red-espana {
                right: 56px;
              }
            }
            @media (max-width: 767px) {
              .portada-hero {
                padding-top: 8px;
              }
              .portada-red-espana {
                display: block;
                width: calc(100% + 32px);
                max-width: none;
                margin: 0 -16px 8px;
                padding: 0;
                box-sizing: border-box;
                color: #fff;
                line-height: 0;
              }
              .portada-red-espana svg {
                display: block;
                width: 86%;
                height: auto;
                margin: 0 auto;
              }
            }

            .portada-logo-row {
              display: flex;
              flex-direction: column;
              gap: 12px;
              align-items: center;
              margin-bottom: 0;
              min-width: 0;
              text-align: center;
            }
            @media (min-width: 768px) {
              .portada-logo-row {
                flex-direction: row;
                gap: 16px;
                align-items: flex-start;
                text-align: left;
              }
            }

            /* Solo aviso + 3 botones (NO logo ni título) */
            .portada-izq-baja {
              margin-top: 0;
            }
            @media (min-width: 768px) {
              .portada-izq-baja {
                margin-top: 1cm;
                transform: translateY(-1.2cm);
              }
            }

            /* Logo: en móvil cabe; en PC caja 242 (no empuja layout) */
            .portada-logo {
              width: min(210px, 62vw);
              max-width: 100%;
              flex-shrink: 0;
              position: relative;
              z-index: 2;
              overflow: visible;
            }
            @media (min-width: 768px) {
              .portada-logo {
                width: 242px;
                max-width: 242px;
                transform: translateY(2mm);
              }
            }
            .portada-logo img {
              display: block;
              width: 100%;
              max-width: 100%;
              height: auto;
            }
            @media (min-width: 768px) {
              .portada-logo img {
                width: calc(242px + 6mm);
                max-width: none;
                margin-left: -3mm;
                margin-top: -3mm;
              }
            }

            .portada-titulos {
              min-width: 0;
              width: 100%;
              padding-top: 0;
              margin-left: 0;
            }
            @media (min-width: 768px) {
              .portada-titulos {
                flex: 1;
                width: auto;
                padding-top: 4px;
                margin-left: 20mm;
              }
            }
            .portada-hero h1 {
              margin: 0 0 8px;
              font-family: "Segoe UI", system-ui, sans-serif;
              font-size: calc(clamp(1.1rem, 2.2vw, 1.85rem) + 3pt);
              line-height: 1.12;
              font-weight: 800;
            }
            .portada-hero h1 span {
              display: block;
            }
            @media (min-width: 768px) {
              .portada-hero h1 span {
                white-space: nowrap;
              }
            }
            .portada-lead {
              margin: 0 auto;
              font-size: calc(14px + 2pt);
              line-height: 1.4;
              color: #ecfdf5;
              max-width: 34ch;
              font-family: "Segoe UI", system-ui, sans-serif;
            }
            @media (min-width: 768px) {
              .portada-lead {
                margin: 0;
              }
            }
            @media (min-width: 1530px) {
              .portada-lead {
                max-width: none;
                width: max-content;
              }
              .portada-lead span {
                display: block;
                white-space: nowrap;
              }
            }

            .portada-prioridad {
              margin: 0 0 12px;
              padding: 12px 14px;
              border-radius: 12px;
              background: rgba(255,255,255,.1);
              border: 1px solid rgba(255,255,255,.18);
              font-family: "Segoe UI", system-ui, sans-serif;
              font-size: calc(13px + 2pt);
              line-height: 1.4;
              color: #e6fffa;
              max-width: 520px;
            }
            .portada-prioridad span { display: block; }
            @media (min-width: 768px) {
              .portada-prioridad span {
                white-space: nowrap;
              }
            }
            .portada-frase-gratis {
              margin: 12px 0 10px;
              font-size: calc(16px + 2pt);
              font-weight: 700;
              line-height: 1.3;
              color: #fff;
            }
            @media (min-width: 768px) {
              .portada-frase-gratis {
                margin-top: 4rem;
              }
            }
            .portada-hint-soft {
              margin: 0;
              font-size: calc(12px + 2pt);
              color: #d1fae5;
              font-weight: 400;
            }

            .portada-acciones {
              display: grid;
              gap: 14px;
              max-width: 440px;
            }
            .portada-acciones a {
              display: flex !important;
              align-items: center;
              justify-content: flex-start !important;
              gap: 10px;
              width: 100%;
              text-align: left !important;
              border-radius: 14px !important;
              padding: 13px 16px !important;
              font-size: calc(15px + 2pt) !important;
              font-weight: 700 !important;
              min-height: 0 !important;
              box-shadow: 0 6px 16px rgba(0,0,0,.12);
            }
            .portada-btn-aviso > span:first-child {
              font-size: calc(12px + 2pt) !important;
            }
            .portada-btn-viaje {
              background: #10b981 !important;
              color: #052e1c !important;
              border: none !important;
            }
            .portada-acciones a.portada-btn-viaje {
              justify-content: center !important;
              text-align: center !important;
              padding: 22px 18px !important;
              font-size: calc(22px + 2pt) !important;
              min-height: 4.4rem !important;
              letter-spacing: .02em;
            }
            .portada-btn-viaje:hover { background: #34d399 !important; }
            .portada-btn-muni {
              background: #fff !important;
              color: #064e3b !important;
              border: none !important;
            }
            .portada-btn-muni:hover { background: #ecfdf5 !important; }
            .portada-btn-aviso {
              background: #34d399 !important;
              color: #064e3b !important;
              border: 1px solid #6ee7b7 !important;
              flex-direction: column !important;
              align-items: flex-start !important;
              gap: 2px !important;
            }
            .portada-btn-aviso:hover { background: #6ee7b7 !important; }
            .portada-icon { font-size: 22px; line-height: 1; display: inline-flex; align-items: center; }
            .portada-icon-casitas {
              position: relative;
              width: 1.15em;
              height: 1em;
              overflow: visible !important;
              flex-shrink: 0;
            }
            .portada-icon-casitas > span {
              position: absolute;
              left: 50%;
              top: 50%;
              font-size: 34px;
              line-height: 1;
              transform: translate(-50%, -50%);
              pointer-events: none;
            }
            /* Hueco normal del icono; el dibujo puede ser más grande sin subir el botón */
            .portada-acciones a.portada-btn-viaje,
            .portada-acciones a.portada-btn-muni,
            .portada-buscar a {
              overflow: visible !important;
            }
            .portada-icon-carretera {
              position: relative;
              width: 1.15em;
              height: 1em;
              overflow: visible !important;
              flex-shrink: 0;
              z-index: 1;
            }
            .portada-carretera-svg {
              position: absolute;
              left: 50%;
              top: 50%;
              width: 52px !important;
              height: 52px !important;
              max-width: none !important;
              max-height: none !important;
              transform: translate(-50%, -50%);
              display: block;
              pointer-events: none;
            }

            /* Foto + texto: abajo de la 1ª pantalla; el texto SIEMPRE visible encima de la barra */
            .portada-visual {
              display: flex;
              flex-direction: column;
              justify-content: flex-start;
              gap: 10px;
              min-width: 0;
            }
            @media (min-width: 768px) {
              .portada-visual {
                padding-top: 0;
                /* Hueco = altura de la barra fija; el texto queda a ras, sin taparse */
                padding-bottom: 5.5rem;
                height: 100%;
                min-height: 0;
                max-height: 100%;
                justify-content: flex-end;
                box-sizing: border-box;
              }
            }
            .portada-foto {
              background: #0f3d2e;
              border-radius: 18px;
              border: 1px solid rgba(255,255,255,.2);
              overflow: hidden;
              padding: 8px;
              display: grid;
              place-items: center;
              min-height: 0;
            }
            @media (min-width: 768px) {
              .portada-foto {
                /* Deja sitio al texto «es gratis» debajo */
                max-height: calc(100% - 4.5rem);
              }
            }
            .portada-foto img {
              display: block;
              width: 100%;
              max-width: 40rem;
              height: auto;
            }
            @media (min-width: 768px) {
              .portada-foto img {
                max-width: min(100%, 40rem);
                max-height: 100%;
                width: auto;
                object-fit: contain;
              }
            }
            .portada-gratis {
              font-size: calc(14px + 2pt);
              line-height: 1.35;
              color: #fff;
              padding-bottom: 0;
              flex-shrink: 0;
            }
            .portada-gratis b { color: #5eead4; }

            .portada-banda {
              background: #ecfdf5;
              padding: 40px 16px 28px;
            }
            @media (min-width: 768px) {
              .portada-banda { padding: 48px 48px 36px; }
            }
            .portada-frases {
              display: grid;
              grid-template-columns: 1fr;
              gap: 24px;
              align-items: center;
              margin-bottom: 36px;
            }
            @media (min-width: 1024px) {
              .portada-frases {
                grid-template-columns: 1fr auto 1fr;
                gap: 28px;
              }
            }
            .portada-frases p {
              margin: 0;
              font-size: clamp(1.1rem, 2vw, 1.4rem);
              font-weight: 750;
              line-height: 1.25;
              color: #065f46;
              text-align: center;
            }
            @media (min-width: 1024px) {
              .portada-frases p { text-align: left; }
            }
            .portada-sofa {
              margin: 0 auto;
              width: 100%;
              max-width: 22rem;
            }
            @media (min-width: 1024px) {
              .portada-sofa { max-width: 36rem; }
            }
            .portada-sofa img {
              display: block;
              width: 100%;
              height: auto;
              border-radius: 16px;
            }
            .portada-buscar {
              display: grid;
              grid-template-columns: 1fr;
              gap: 16px;
              max-width: 820px;
              margin: 0 auto;
            }
            @media (min-width: 640px) {
              .portada-buscar { grid-template-columns: 1fr 1fr; }
            }
            .portada-buscar a {
              display: flex !important;
              align-items: center;
              justify-content: center !important;
              gap: 10px;
              border-radius: 14px !important;
              padding: 14px 16px !important;
              font-size: 15px !important;
              font-weight: 700 !important;
              min-height: 0 !important;
              box-shadow: none !important;
            }
            .portada-buscar-blanco {
              background: #fff !important;
              color: #065f46 !important;
              border: 1px solid #a7f3d0 !important;
            }
            .portada-buscar-verde {
              background: #059669 !important;
              color: #fff !important;
              border-color: transparent !important;
            }
            .portada-otras {
              background: #047857;
              padding: 28px 16px 8rem;
            }
            @media (min-width: 768px) {
              .portada-otras { padding-bottom: 7rem; }
            }
            .portada-otras .portada-acciones {
              margin: 0 auto;
            }
          `,
        }}
      />

      <div className="portada-mock">
        <section className="portada-hero">
          <div className="portada-hero-izq">
            <div className="portada-logo-row">
              <p className="portada-red-espana">
                <span className="portada-red-espana-pc">
                  La red española de viajes
                </span>
                <svg
                  viewBox="0 0 1000 140"
                  role="img"
                  aria-label="La red española de viajes"
                >
                  <text
                    x="500"
                    y="104"
                    textAnchor="middle"
                    fill="#ffffff"
                    fontFamily="Segoe UI, system-ui, sans-serif"
                    fontWeight="700"
                    fontSize="92"
                    textLength="1000"
                    lengthAdjust="spacingAndGlyphs"
                  >
                    La red española de viajes
                  </text>
                </svg>
              </p>
              <div className="portada-logo">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={BRAND.logo}
                  alt="Transporte Social"
                  width={265}
                  height={265}
                />
              </div>
              <div className="portada-titulos">
                <h1>
                  <span>Comparte tu viaje.</span>
                  <span>Y con bultos y mascotas.</span>
                  <span>y también en moto</span>
                </h1>
                <p className="portada-lead">
                  <span>Conectamos conductores fiables con</span>{" "}
                  <span>quienes necesitan viajar, enviar un paquete o</span>{" "}
                  <span>desplazarse con su mascota compartiendo ruta.</span>
                </p>
              </div>
            </div>

            <div className="portada-izq-baja">
              <div className="portada-prioridad">
                <span>
                  Arrancamos en la provincia de Burgos, en la conexión Burgos ↔
                  Madrid.
                </span>
                <span>
                  El corredor Madrid ↔ Andalucía es clave ahora, con muchísima
                  demanda.
                </span>
              </div>

              <p className="portada-frase-gratis">
                Es GRATIS, cualquier tipo de vehículo
              </p>
              <div className="portada-acciones">
                <ButtonLink
                  href="/rutas/nueva"
                  variant="primary"
                  fullWidth
                  className="portada-btn-viaje"
                >
                  PUBLICA TU VIAJE
                </ButtonLink>
                <p className="portada-hint-soft">
                  Podrás editar el viaje mientras no haya reservas.
                </p>
              </div>
            </div>
          </div>

          <div className="portada-visual">
            <div className="portada-foto">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={BRAND.heroNevera} alt="" />
            </div>
            <div className="portada-gratis">
              <b>✓</b> Usar Transporte Social es gratis
              <br />
              Además custodiamos el importe del viaje hasta confirmar que todo
              ha ido bien.
            </div>
          </div>
        </section>

        <section className="portada-banda">
          <div className="portada-frases">
            <p>
              Más económico, más eficiente, menos tiempo
              <br />
              Ahorra en cada trayecto
              <br />
              También en moto
            </p>
            <div className="portada-sofa">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={BRAND.heroSofa}
                alt="Transporte Social — compartiendo ruta con humor"
              />
            </div>
            <p>
              De tú a tú
              <br />
              Pasajeros, bultos y mascotas
              <br />
              Tienes también la opción de solicitar una rebaja
              <br />
              Y la diferencia vuelve a tu bolsillo
            </p>
          </div>

          <div className="portada-buscar">
            <ButtonLink
              href="/rutas"
              variant="primary"
              fullWidth
              className="portada-buscar-verde"
            >
              <span className="portada-icon portada-icon-carretera" aria-hidden>
                <IconoCarretera id="buscar" />
              </span>
              Buscar viajes por carretera
            </ButtonLink>
            <ButtonLink
              href="/ciudad"
              variant="secondary"
              fullWidth
              className="portada-buscar-blanco"
            >
              <span className="portada-icon portada-icon-casitas" aria-hidden>
                <span>🏘️</span>
              </span>
              Buscar rutas dentro de mi ciudad
            </ButtonLink>
          </div>
        </section>

        <section className="portada-otras">
          <div className="portada-acciones">
            <ButtonLink
              href="/ciudad/nueva"
              variant="secondary"
              fullWidth
              className="portada-btn-muni"
            >
              <span className="portada-icon portada-icon-casitas" aria-hidden>
                <span>🏘️</span>
              </span>
              PUBLICAR ruta dentro de mi ciudad
            </ButtonLink>
            <ButtonLink
              href="/bultos/nuevo?entrada=portada"
              variant="secondary"
              fullWidth
              className="portada-btn-aviso"
            >
              <span className="flex items-center gap-2 text-xs font-semibold sm:text-sm">
                <span className="portada-icon" aria-hidden>
                  📦
                </span>
                (Soy Remitente/Pasajero)
              </span>
              <span>AVISARME si un conductor hace esta ruta</span>
            </ButtonLink>
          </div>
        </section>

      </div>
    </>
  );
}
