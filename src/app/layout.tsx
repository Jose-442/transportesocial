import type { Metadata, Viewport } from "next";
import Script from "next/script";

import { Geist } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { AppShell } from "@/components/layout/AppShell";
import { ScrollCampoVacio } from "@/components/ui/ScrollCampoVacio";
import { CookieBanner } from "@/components/legal/CookieBanner";
import { GoogleAnalytics } from "@/components/analytics/GoogleAnalytics";
import { AddToHomeScreenBanner } from "@/components/pwa/AddToHomeScreenBanner";
import { ServiceWorkerRegistrar } from "@/components/pwa/ServiceWorkerRegistrar";
import { APP_NAME } from "@/lib/constants";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://www.transportesocial.es"),
  title: {
    default: APP_NAME,
    template: `%s · ${APP_NAME}`,
  },
  description:
    "Comparte viajes por carretera o ciudad. Los conductores publican sus trayectos y puedes reservar plaza, enviar bultos, sobres o viajar con mascota cuando el conductor lo permita.",
  openGraph: {
    type: "website",
    locale: "es_ES",
    siteName: APP_NAME,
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
    images: ["/brand/logo.png"],
  },
  icons: {
    icon: "/brand/icon-192.png",
    apple: "/brand/apple-touch-icon.png",
  },
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    title: APP_NAME,
    statusBarStyle: "default",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#047857",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className={`${geistSans.variable} h-full`}>
      <body className="min-h-dvh antialiased">
        <AppShell>{children}</AppShell>
        <ScrollCampoVacio />
        <ServiceWorkerRegistrar />
        <AddToHomeScreenBanner />
        <CookieBanner />
        <GoogleAnalytics />
        <Analytics />
        <Script
  id="meta-pixel"
  strategy="afterInteractive"
  dangerouslySetInnerHTML={{
    __html: `
      !function(f,b,e,v,n,t,s)
      {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
      n.callMethod.apply(n,arguments):n.queue.push(arguments)};
      if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
      n.queue=[];t=b.createElement(e);t.async=!0;
      t.src=v;s=b.getElementsByTagName(e)[0];
      s.parentNode.insertBefore(t,s)}(window, document,'script',
      'https://connect.facebook.net/en_US/fbevents.js');
      fbq('init', '1814330709642905');

      fbq('track', 'PageView');
    `,
  }}
/>

      </body>
    </html>
  );
}
