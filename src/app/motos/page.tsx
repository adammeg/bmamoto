import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, MessageCircle } from "lucide-react";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import JsonLd from "@/components/seo/JsonLd";
import ModelCard from "@/components/motos/ModelCard";
import { site } from "@/config/site";
import { breadcrumbJsonLd } from "@/lib/seo";
import { getPublishedMotorcycles } from "@/lib/motorcycles";
import { buildWhatsAppUrl } from "@/lib/links";

const description =
  "Découvrez la gamme de scooters et motos BMA en Tunisie : BMA Fighter 125 et BMA TDM+ 125. Caractéristiques confirmées et informations auprès de BMA Motos.";

export const metadata: Metadata = {
  title: "Notre gamme",
  description,
  alternates: { canonical: "/motos" },
  openGraph: {
    type: "website",
    locale: "fr_TN",
    siteName: site.name,
    url: "/motos",
    title: "Notre gamme | BMA Motos",
    description,
    images: [
      {
        url: "/og/bma-og.jpg",
        width: 1200,
        height: 630,
        alt: "BMA Motos — Best Moto Advanced",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Notre gamme | BMA Motos",
    description,
    images: ["/og/bma-og.jpg"],
  },
};

export default function MotorcyclesPage() {
  const models = getPublishedMotorcycles();

  return (
    <div className="relative bg-deep text-bone">
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Accueil", path: "/" },
          { name: "Notre gamme", path: "/motos" },
        ])}
      />

      {/* En-tête */}
      <section className="relative overflow-hidden border-b border-white/10 pt-20">
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(ellipse_60%_70%_at_82%_10%,rgba(225,6,0,0.14),transparent_62%)]"
        />
        <div aria-hidden="true" className="blueprint-grid absolute inset-0 opacity-60" />
        <span
          aria-hidden="true"
          className="outline-text pointer-events-none absolute -right-4 bottom-2 hidden select-none font-display text-[22vw] font-bold leading-none tracking-[-0.06em] md:block"
        >
          BMA
        </span>

        <div className="shell relative py-16 md:py-24 lg:py-28">
          <Breadcrumbs
            items={[{ name: "Accueil", href: "/" }, { name: "Notre gamme" }]}
            className="mb-10"
          />
          <p className="kicker text-bone/75">Notre gamme</p>
          <h1 className="headline mt-5 text-[clamp(2.9rem,10vw,7.6rem)] text-bone">
            Notre gamme.
          </h1>
          <div className="mt-7 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <p className="lede max-w-xl text-bone/65">
              Des modèles pensés pour le quotidien, présentés avec leurs équipements confirmés par
              BMA Motos. Trouvez le caractère qui vous correspond.
            </p>
            <p className="mono flex items-center gap-2 text-bone/45">
              <span className="h-1.5 w-1.5 rounded-full bg-race" aria-hidden="true" />
              {models.length} modèle{models.length > 1 ? "s" : ""} disponible
              {models.length > 1 ? "s" : ""} en Tunisie
            </p>
          </div>
        </div>
      </section>

      {/* Modèles */}
      <section aria-label="Modèles BMA" className="relative py-[clamp(4rem,8vw,7.5rem)]">
        <div className="shell">
          <div className="grid gap-5 md:grid-cols-2 md:gap-6">
            {models.map((model, index) => (
              <div key={model.slug} data-reveal={index === 0 ? "left" : "right"}>
                <ModelCard model={model} index={index} className="h-full" />
              </div>
            ))}
          </div>

          <p className="mono mt-8 text-bone/35">
            Seuls les équipements confirmés par BMA Motos sont publiés. Les caractéristiques non
            validées ne sont pas affichées.
          </p>
        </div>
      </section>

      {/* Aide au choix */}
      <section className="relative overflow-hidden border-t border-white/10 bg-carbon py-[clamp(4rem,8vw,7rem)]">
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(ellipse_50%_70%_at_15%_50%,rgba(225,6,0,0.10),transparent_65%)]"
        />
        <div className="shell relative grid gap-8 lg:grid-cols-12 lg:items-center">
          <div data-reveal className="lg:col-span-7">
            <p className="kicker text-bone/75">Besoin d’un conseil ?</p>
            <h2 className="headline mt-5 text-[clamp(2.2rem,5.4vw,4.6rem)] text-bone">
              Trouvons ensemble votre prochain deux-roues.
            </h2>
            <p className="lede mt-6 max-w-xl text-bone/65">
              Notre équipe répond à vos questions sur les modèles, les équipements et le réseau de
              revendeurs BMA en Tunisie.
            </p>
          </div>
          <div data-reveal="right" data-reveal-delay="0.1" className="flex flex-col gap-3 lg:col-span-5">
            <Link href="/contact" className="btn btn-primary w-full">
              Nous contacter
              <ArrowRight size={15} aria-hidden="true" />
            </Link>
            <a
              href={buildWhatsAppUrl(
                "Bonjour BMA Motos, je souhaite obtenir plus d'informations sur votre gamme.",
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-outline w-full text-bone"
            >
              <MessageCircle size={15} aria-hidden="true" />
              Discuter sur WhatsApp
            </a>
            <a
              href={site.phoneHref}
              className="mono mt-2 inline-flex items-center justify-center gap-2 text-bone/60 transition-colors hover:text-bone"
            >
              {site.phone}
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
