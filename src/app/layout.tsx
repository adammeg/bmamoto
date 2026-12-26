import type { Metadata, Viewport } from "next";
import { IBM_Plex_Mono, Manrope, Space_Grotesk } from "next/font/google";
import "./globals.css";
import Navigation from "@/components/navigation/Navigation";
import Footer from "@/components/layout/Footer";
import SkipLink from "@/components/ui/SkipLink";
import ScrollReveal from "@/components/ui/ScrollReveal";
import JsonLd from "@/components/seo/JsonLd";
import { site } from "@/config/site";
import {
  graphJsonLd,
  localBusinessJsonLd,
  organizationJsonLd,
  websiteJsonLd,
} from "@/lib/seo";

const display = Space_Grotesk({
  variable: "--ff-display",
  subsets: ["latin"],
  display: "swap",
});

const body = Manrope({
  variable: "--ff-body",
  subsets: ["latin"],
  display: "swap",
});

const mono = IBM_Plex_Mono({
  variable: "--ff-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

const defaultDescription =
  "Découvrez la gamme de motos et scooters BMA en Tunisie, notamment la BMA Fighter 125 et la BMA TDM+ 125, et contactez notre équipe pour plus d'informations.";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: "BMA Motos Tunisie | Best Moto Advanced",
    template: "%s | BMA Motos",
  },
  description: defaultDescription,
  applicationName: site.name,
  authors: [{ name: site.name, url: site.url }],
  creator: site.company,
  publisher: site.company,
  alternates: { canonical: "/" },
  keywords: [
    "BMA Motos",
    "Best Moto Advanced",
    "BMA Fighter 125",
    "BMA TDM+ 125",
    "scooter 125 cc Tunisie",
    "moto 125 Tunisie",
    "concessionnaire moto Le Bardo",
    "moto Tunis",
  ],
  openGraph: {
    type: "website",
    locale: "fr_TN",
    siteName: site.name,
    url: site.url,
    title: "BMA Motos Tunisie | Best Moto Advanced",
    description: defaultDescription,
    images: [
      {
        url: "/og/bma-og.jpg",
        width: 1200,
        height: 630,
        alt: "BMA Motos — Best Moto Advanced, BMA Fighter 125",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "BMA Motos Tunisie | Best Moto Advanced",
    description: defaultDescription,
    images: ["/og/bma-og.jpg"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  formatDetection: { telephone: false, address: false, email: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#030303",
  colorScheme: "dark",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="fr"
      className={`${display.variable} ${body.variable} ${mono.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-deep">
        <JsonLd
          id="jsonld-site"
          data={graphJsonLd(organizationJsonLd(), websiteJsonLd(), localBusinessJsonLd())}
        />
        <SkipLink />
        <Navigation />
        <main id="contenu" tabIndex={-1} className="min-h-screen">
          {children}
        </main>
        <Footer />
        <ScrollReveal />
      </body>
    </html>
  );
}
