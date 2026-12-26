import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Factory, Handshake, Phone, Store } from "lucide-react";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import JsonLd from "@/components/seo/JsonLd";
import { brand } from "@/config/brand";
import { site } from "@/config/site";
import { getPublishedMotorcycles } from "@/lib/motorcycles";
import { breadcrumbJsonLd } from "@/lib/seo";

const description =
  "BMA Motos — Best Moto Advanced : importation et distribution de motos et scooters en Tunisie. Découvrez notre identité, notre vision et notre réseau de revendeurs partenaires.";

export const metadata: Metadata = {
  title: "À propos",
  description,
  alternates: { canonical: "/a-propos" },
  openGraph: {
    type: "website",
    locale: "fr_TN",
    siteName: site.name,
    url: "/a-propos",
    title: "À propos | BMA Motos",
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
    title: "À propos | BMA Motos",
    description,
    images: ["/og/bma-og.jpg"],
  },
};

const pillars = [
  {
    title: "Importation",
    icon: Factory,
    text: "BMA Motos importe des motos et scooters sélectionnés pour le marché tunisien, avec une exigence : proposer des modèles au caractère affirmé et adaptés aux usages du quotidien.",
  },
  {
    title: "Distribution",
    icon: Store,
    text: "Les modèles de la gamme BMA sont distribués en Tunisie sous l’enseigne BMA Motos. Une présence commerciale qui rapproche l’offre des utilisateurs et des passionnés.",
  },
  {
    title: "Réseau de revendeurs partenaires",
    icon: Handshake,
    text: "Des revendeurs partenaires participent au développement du réseau BMA à travers le pays. Professionnels du secteur moto, ils relaient la gamme et accompagnent les clients au plus près.",
  },
];

export default function AboutPage() {
  const models = getPublishedMotorcycles();

  return (
    <div className="relative bg-deep text-bone">
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Accueil", path: "/" },
          { name: "À propos", path: "/a-propos" },
        ])}
      />

      {/* Héros */}
      <section className="relative overflow-hidden border-b border-white/10 pt-20">
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(ellipse_60%_70%_at_82%_16%,rgba(225,6,0,0.15),transparent_62%)]"
        />
        <div aria-hidden="true" className="blueprint-grid absolute inset-0 opacity-60" />
        <span
          aria-hidden="true"
          className="outline-text pointer-events-none absolute -bottom-6 -right-4 hidden select-none font-display text-[24vw] font-bold leading-none tracking-[-0.06em] sm:block"
        >
          BMA
        </span>

        <div className="shell relative py-16 md:py-24 lg:py-28">
          <Breadcrumbs
            items={[{ name: "Accueil", href: "/" }, { name: "À propos" }]}
            className="mb-10"
          />
          <p className="kicker text-bone/75">À propos de BMA Motos</p>
          <h1 className="headline mt-5 text-[clamp(2.9rem,10vw,8.2rem)] text-bone">
            Best Moto Advanced.
          </h1>
          <p className="mt-7 max-w-2xl font-display text-[clamp(1.3rem,3vw,2.2rem)] font-medium leading-tight tracking-[-0.02em] text-bone/85">
            Une identité. Une vision. <span className="text-race">Une passion pour la route.</span>
          </p>
        </div>
      </section>

      {/* Histoire / vision */}
      <section className="relative py-[clamp(4rem,8vw,7.5rem)]">
        <div className="shell grid gap-10 lg:grid-cols-12 lg:gap-12">
          <div data-reveal className="lg:col-span-5">
            <p className="kicker text-bone/75">Notre identité</p>
            <h2 className="headline mt-5 text-[clamp(2.3rem,5.4vw,4.8rem)] text-bone">
              Une nouvelle vision de la mobilité.
            </h2>
          </div>
          <div data-reveal="right" data-reveal-delay="0.08" className="lg:col-span-7">
            <p className="text-lg leading-relaxed text-bone/75 md:text-xl">
              {brand.description}
            </p>
            <p className="mt-6 text-base leading-relaxed text-bone/55">
              Derrière l’enseigne BMA Motos — pour Best Moto Advanced — se trouve la société{" "}
              {site.company}, établie au Bardo, en Tunisie. Notre approche est simple : présenter
              une gamme lisible, mettre en avant les équipements réellement confirmés et rester
              disponibles pour répondre à vos questions, que vous soyez un futur conducteur ou un
              professionnel du secteur.
            </p>
            <p className="mt-6 text-base leading-relaxed text-bone/55">
              De la BMA Fighter 125, au caractère aventureux et à la signature lumineuse en X, à la
              BMA TDM+ 125, pensée pour le quotidien avec son freinage double disque CBS et ses
              équipements confirmés, chaque modèle de la gamme possède sa propre personnalité.
            </p>
            <p className="mono mt-8 text-bone/35">BMA Motos — Best Moto Advanced · Tunisie</p>
          </div>
        </div>
      </section>

      {/* Nos piliers */}
      <section className="relative overflow-hidden border-y border-white/10 bg-carbon py-[clamp(4rem,8vw,7.5rem)]">
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(ellipse_50%_60%_at_10%_30%,rgba(225,6,0,0.10),transparent_65%)]"
        />
        <div className="shell relative">
          <div data-reveal className="max-w-3xl">
            <p className="kicker text-bone/75">Nos piliers</p>
            <h2 className="headline mt-5 text-[clamp(2.3rem,5.6vw,5rem)] text-bone">
              De l’importation à la route.
            </h2>
            <p className="lede mt-6 max-w-xl text-bone/65">
              Trois activités complémentaires structurent l’activité de BMA Motos en Tunisie.
            </p>
          </div>

          <ol className="mt-12 grid gap-5 md:mt-16 md:grid-cols-3 md:gap-6">
            {pillars.map((pillar, index) => {
              const Icon = pillar.icon;
              return (
                <li
                  key={pillar.title}
                  data-reveal
                  data-reveal-delay={String(index * 0.08)}
                  className="flex flex-col border border-white/10 bg-deep/60 p-6 backdrop-blur-sm md:p-8"
                >
                  <div className="flex items-center justify-between">
                    <span className="inline-flex h-12 w-12 items-center justify-center border border-white/12 text-race">
                      <Icon size={20} aria-hidden="true" />
                    </span>
                    <span className="mono text-bone/35">0{index + 1}</span>
                  </div>
                  <h3 className="mt-7 font-display text-[1.6rem] font-bold leading-tight tracking-[-0.02em] md:text-[1.8rem]">
                    {pillar.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-bone/60">{pillar.text}</p>
                </li>
              );
            })}
          </ol>
        </div>
      </section>

      {/* Informations vérifiées */}
      <section className="relative py-[clamp(4rem,8vw,7.5rem)]">
        <div className="shell grid gap-10 lg:grid-cols-12 lg:gap-12">
          <div data-reveal className="lg:col-span-5">
            <p className="kicker text-bone/75">En bref</p>
            <h2 className="headline mt-5 text-[clamp(2.2rem,5.2vw,4.6rem)] text-bone">
              L’essentiel, sans détour.
            </h2>
            <p className="mt-6 max-w-md text-sm leading-relaxed text-bone/55">
              Les informations ci-contre sont celles communiquées par BMA Motos et vérifiables.
              Aucune donnée non confirmée n’est publiée.
            </p>
          </div>

          <div data-reveal="right" data-reveal-delay="0.08" className="lg:col-span-7">
            <dl className="border-t border-white/10">
              <div className="grid gap-2 border-b border-white/10 py-5 sm:grid-cols-[11rem_1fr] sm:gap-6">
                <dt className="mono text-bone/45">Enseigne</dt>
                <dd className="text-base text-bone/85">
                  BMA Motos — Best Moto Advanced
                </dd>
              </div>
              <div className="grid gap-2 border-b border-white/10 py-5 sm:grid-cols-[11rem_1fr] sm:gap-6">
                <dt className="mono text-bone/45">Société</dt>
                <dd className="text-base text-bone/85">{site.company}</dd>
              </div>
              <div className="grid gap-2 border-b border-white/10 py-5 sm:grid-cols-[11rem_1fr] sm:gap-6">
                <dt className="mono text-bone/45">Activité</dt>
                <dd className="text-base text-bone/85">
                  Importation et distribution de motos et scooters en Tunisie
                </dd>
              </div>
              <div className="grid gap-2 border-b border-white/10 py-5 sm:grid-cols-[11rem_1fr] sm:gap-6">
                <dt className="mono text-bone/45">Adresse</dt>
                <dd className="text-base not-italic leading-relaxed text-bone/85">
                  {site.street}
                  <br />
                  {site.city}, {site.countryName}
                </dd>
              </div>
              <div className="grid gap-2 border-b border-white/10 py-5 sm:grid-cols-[11rem_1fr] sm:gap-6">
                <dt className="mono text-bone/45">Modèles au catalogue</dt>
                <dd className="flex flex-col gap-2.5">
                  {models.map((model) => (
                    <Link
                      key={model.slug}
                      href={`/motos/${model.slug}`}
                      className="group inline-flex w-fit items-center gap-2 text-base font-semibold text-bone/85 transition-colors hover:text-race"
                    >
                      {model.name}
                      <ArrowUpRight
                        size={14}
                        aria-hidden="true"
                        className="opacity-60 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      />
                    </Link>
                  ))}
                </dd>
              </div>
              <div className="grid gap-2 border-b border-white/10 py-5 sm:grid-cols-[11rem_1fr] sm:gap-6">
                <dt className="mono text-bone/45">Téléphone</dt>
                <dd>
                  <a
                    href={site.phoneHref}
                    className="inline-flex items-center gap-2 text-base font-semibold text-bone/85 transition-colors hover:text-race"
                  >
                    <Phone size={15} aria-hidden="true" className="text-race" />
                    {site.phone}
                  </a>
                </dd>
              </div>
              <div className="grid gap-2 border-b border-white/10 py-5 sm:grid-cols-[11rem_1fr] sm:gap-6">
                <dt className="mono text-bone/45">Facebook</dt>
                <dd>
                  <a
                    href={site.facebook}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-base text-bone/85 transition-colors hover:text-race"
                  >
                    BMA Motos
                    <ArrowUpRight size={14} aria-hidden="true" />
                  </a>
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="relative overflow-hidden border-t border-white/10 bg-carbon py-[clamp(4rem,8vw,7rem)]">
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(ellipse_55%_75%_at_85%_30%,rgba(225,6,0,0.16),transparent_62%)]"
        />
        <div className="shell relative grid gap-8 lg:grid-cols-12 lg:items-end">
          <div data-reveal className="lg:col-span-7">
            <p className="kicker text-bone/75">Prendre contact</p>
            <h2 className="headline mt-5 text-[clamp(2.4rem,6vw,5.4rem)] text-bone">
              Découvrez la gamme BMA.
            </h2>
            <p className="lede mt-6 max-w-xl text-bone/65">
              Explorez les modèles disponibles en Tunisie ou échangez directement avec notre équipe.
            </p>
          </div>
          <div data-reveal="right" data-reveal-delay="0.08" className="flex flex-col gap-3 lg:col-span-5">
            <Link href="/motos" className="btn btn-primary w-full">
              Voir notre gamme
              <ArrowRight size={15} aria-hidden="true" />
            </Link>
            <Link href="/contact" className="btn btn-outline w-full text-bone">
              Nous contacter
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
