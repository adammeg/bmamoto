import type { Metadata } from "next";
import { Suspense } from "react";
import { ArrowUpRight, Clock, MapPin, MessageCircle, Phone } from "lucide-react";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import FacebookIcon from "@/components/ui/FacebookIcon";
import JsonLd from "@/components/seo/JsonLd";
import ContactForm from "@/components/contact/ContactForm";
import { site } from "@/config/site";
import { getAllModelNames } from "@/lib/motorcycles";
import { buildWhatsAppUrl } from "@/lib/links";
import { breadcrumbJsonLd } from "@/lib/seo";

const description =
  "Contactez BMA Motos : formulaire en ligne, téléphone, WhatsApp et adresse à Le Bardo. Une question sur la BMA Fighter 125, la BMA TDM+ 125 ou le réseau de revendeurs ?";

export const metadata: Metadata = {
  title: "Contact",
  description,
  alternates: { canonical: "/contact" },
  openGraph: {
    type: "website",
    locale: "fr_TN",
    siteName: site.name,
    url: "/contact",
    title: "Contact | BMA Motos",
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
    title: "Contact | BMA Motos",
    description,
    images: ["/og/bma-og.jpg"],
  },
};

function FormFallback() {
  return (
    <div aria-hidden="true" className="grid gap-5">
      <div className="grid gap-5 md:grid-cols-2">
        <div className="h-[4.6rem] animate-pulse bg-white/[0.04]" />
        <div className="h-[4.6rem] animate-pulse bg-white/[0.04]" />
        <div className="h-[4.6rem] animate-pulse bg-white/[0.04]" />
        <div className="h-[4.6rem] animate-pulse bg-white/[0.04]" />
      </div>
      <div className="h-[4.6rem] animate-pulse bg-white/[0.04]" />
      <div className="h-[13rem] animate-pulse bg-white/[0.04]" />
      <p className="mono text-bone/40">Chargement du formulaire…</p>
    </div>
  );
}

export default function ContactPage() {
  const modelNames = getAllModelNames();

  return (
    <div className="relative bg-deep pt-20 text-bone">
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Accueil", path: "/" },
          { name: "Contact", path: "/contact" },
        ])}
      />

      {/* En-tête */}
      <section className="relative overflow-hidden border-b border-white/10">
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(ellipse_60%_70%_at_82%_10%,rgba(225,6,0,0.15),transparent_62%)]"
        />
        <div aria-hidden="true" className="blueprint-grid absolute inset-0 opacity-60" />
        <div className="shell relative py-14 md:py-20 lg:py-24">
          <Breadcrumbs
            items={[{ name: "Accueil", href: "/" }, { name: "Contact" }]}
            className="mb-10"
          />
          <p className="kicker text-bone/75">Contact BMA Motos</p>
          <h1 className="headline mt-5 max-w-5xl text-[clamp(2.6rem,8.6vw,6.8rem)] text-bone">
            Parlons de votre prochaine moto.
          </h1>
          <p className="lede mt-7 max-w-2xl text-bone/65">
            Une question sur un modèle, une disponibilité ou le réseau de revendeurs BMA ? Écrivez-nous
            via le formulaire, appelez-nous ou retrouvez-nous en boutique.
          </p>
        </div>
      </section>

      {/* Coordonnées + formulaire */}
      <section className="relative py-[clamp(3.5rem,7vw,6.5rem)]">
        <div className="shell grid gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Colonne coordonnées */}
          <aside className="flex flex-col gap-5 lg:col-span-5">
            <div data-reveal className="border border-white/10 bg-carbon p-6 md:p-7">
              <p className="mono text-bone/45">Téléphone</p>
              <a
                href={site.phoneHref}
                className="mt-3 inline-flex items-center gap-2.5 font-display text-[clamp(1.7rem,3vw,2.3rem)] font-bold leading-none tracking-[-0.02em] transition-colors hover:text-race"
              >
                <Phone size={20} aria-hidden="true" className="text-race" />
                {site.phone}
              </a>
              <p className="mt-4 text-sm leading-relaxed text-bone/55">
                Pour une réponse immédiate ou pour convenir d’un rendez-vous.
              </p>
              <a
                href={buildWhatsAppUrl(
                  "Bonjour BMA Motos, je souhaite obtenir plus d'informations sur vos modèles.",
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="link-arrow mt-5 text-bone/85"
              >
                <MessageCircle size={14} aria-hidden="true" />
                Discuter sur WhatsApp
                <ArrowUpRight size={13} aria-hidden="true" />
              </a>
            </div>

            <div
              data-reveal
              data-reveal-delay="0.06"
              className="border border-white/10 bg-carbon p-6 md:p-7"
            >
              <p className="mono text-bone/45">Adresse</p>
              <address className="mt-3 flex items-start gap-3 text-lg font-semibold not-italic leading-snug">
                <MapPin size={19} aria-hidden="true" className="mt-1 shrink-0 text-race" />
                <span>
                  {site.street}
                  <br />
                  {site.city}, {site.countryName}
                </span>
              </address>
              <p className="mt-3 pl-[1.95rem] text-sm text-bone/55">
                BMA Motos — {site.company}
              </p>
              <div className="mt-5 flex flex-wrap gap-x-6 gap-y-3">
                <a
                  href={site.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link-arrow text-bone/85"
                >
                  Itinéraire
                  <ArrowUpRight size={13} aria-hidden="true" />
                </a>
                <a
                  href={site.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link-arrow text-bone/85"
                >
                  <FacebookIcon size={13} />
                  Facebook
                  <ArrowUpRight size={13} aria-hidden="true" />
                </a>
              </div>
            </div>

            <div
              data-reveal
              data-reveal-delay="0.12"
              className="border border-white/10 bg-carbon p-6 md:p-7"
            >
              <p className="mono flex items-center gap-2 text-bone/45">
                <Clock size={14} aria-hidden="true" className="text-race" />
                Délai de réponse
              </p>
              <p className="mt-3 text-sm leading-relaxed text-bone/60">
                Notre équipe traite les demandes reçues via le formulaire et vous répond dès que
                possible. Pour toute demande urgente, privilégiez le téléphone ou WhatsApp.
              </p>
            </div>

            <div
              data-reveal
              data-reveal-delay="0.18"
              className="border border-race/35 bg-race/[0.07] p-6 md:p-7"
            >
              <p className="kicker text-bone/75">Professionnels</p>
              <p className="mt-4 text-base font-semibold leading-snug">
                Vous souhaitez rejoindre le réseau de revendeurs BMA ?
              </p>
              <p className="mt-2 text-sm leading-relaxed text-bone/60">
                Choisissez le sujet « Partenariat commercial » dans le formulaire : votre demande
                sera orientée vers le service concerné.
              </p>
            </div>
          </aside>

          {/* Formulaire */}
          <div
            data-reveal="right"
            className="relative border border-white/10 bg-carbon p-6 md:p-9 lg:col-span-7 lg:p-10"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-race via-race/30 to-transparent"
            />
            <p className="kicker text-bone/75">Formulaire de contact</p>
            <h2 className="mt-4 font-display text-[clamp(1.9rem,3.4vw,2.8rem)] font-bold leading-none tracking-[-0.025em]">
              Envoyez-nous un message.
            </h2>
            <p className="mt-4 max-w-lg text-sm leading-relaxed text-bone/55">
              Renseignez les champs ci-dessous. Le modèle et le sujet sont présélectionnés lorsque
              vous arrivez depuis une fiche produit ou une offre de partenariat.
            </p>
            <div className="mt-8">
              <Suspense fallback={<FormFallback />}>
                <ContactForm modelNames={modelNames} />
              </Suspense>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
