import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, ArrowUpRight, Check, MessageCircle, Phone } from "lucide-react";
import { clsx } from "clsx";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import JsonLd from "@/components/seo/JsonLd";
import ProductGallery from "@/components/motos/ProductGallery";
import ModelCard from "@/components/motos/ModelCard";
import { site } from "@/config/site";
import {
  getApprovedColours,
  getApprovedDesignDetails,
  getApprovedKeyHighlights,
  getApprovedSpecifications,
  getGalleryImages,
  getMotorcycleBySlug,
  getProductMetadata,
  getPublishedMotorcycles,
  getRelatedMotorcycles,
} from "@/lib/motorcycles";
import { buildProductContactUrl, buildProductWhatsAppUrl } from "@/lib/links";
import { breadcrumbJsonLd, productJsonLd } from "@/lib/seo";

interface ProductPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return getPublishedMotorcycles().map((motorcycle) => ({ slug: motorcycle.slug }));
}

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = getMotorcycleBySlug(slug);
  if (!product) return {};
  return getProductMetadata(product);
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const product = getMotorcycleBySlug(slug);
  if (!product) notFound();

  const paper = product.heroTheme === "paper";
  const highlights = getApprovedKeyHighlights(product);
  const gallery = getGalleryImages(product);
  const designDetails = getApprovedDesignDetails(product);
  const specifications = getApprovedSpecifications(product);
  const colours = getApprovedColours(product);
  const related = getRelatedMotorcycles(product.slug);

  const surface = paper ? "bg-paper text-ink" : "bg-deep text-bone";
  const muted = paper ? "text-ink/60" : "text-bone/60";
  const border = paper ? "border-ink/10" : "border-white/10";

  return (
    <div className={clsx("relative pt-20", surface)}>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Accueil", path: "/" },
          { name: "Notre gamme", path: "/motos" },
          { name: product.name, path: `/motos/${product.slug}` },
        ])}
      />
      <JsonLd data={productJsonLd(product)} />

      {/* ---------------- Héros produit ---------------- */}
      <section className={clsx("relative overflow-hidden border-b", border)}>
        <div
          aria-hidden="true"
          className={clsx(
            "absolute inset-0",
            paper
              ? "bg-[radial-gradient(ellipse_60%_60%_at_78%_40%,rgba(11,11,11,0.05),transparent_66%)]"
              : "bg-[radial-gradient(ellipse_60%_60%_at_76%_42%,rgba(225,6,0,0.12),transparent_64%)]",
          )}
        />
        {!paper && <div aria-hidden="true" className="blueprint-grid absolute inset-0 opacity-50" />}

        <div className="shell relative py-10 md:py-16 lg:py-20">
          <Breadcrumbs
            tone={paper ? "light" : "dark"}
            items={[
              { name: "Accueil", href: "/" },
              { name: "Notre gamme", href: "/motos" },
              { name: product.name },
            ]}
          />

          <div className="mt-6 grid items-center gap-10 md:mt-10 lg:grid-cols-12 lg:gap-8">
            <div className="lg:col-span-6">
              <p className={clsx("kicker", paper ? "text-ink/70" : "text-bone/75")}>
                {product.heroKicker}
              </p>
              <h1 className="headline mt-4 text-[clamp(2.7rem,8vw,6rem)]">{product.name}</h1>
              <p className={clsx("lede mt-5 max-w-xl", muted)}>{product.shortDescription}</p>

              {highlights.length > 0 && (
                <dl className="mt-8 grid max-w-xl grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-3">
                  {highlights.map((highlight) => (
                    <div key={highlight.label} className={clsx("border-t pt-3", border)}>
                      <dt className={clsx("mono text-[0.58rem]", paper ? "text-ink/45" : "text-bone/45")}>
                        {highlight.label}
                      </dt>
                      <dd className="mt-1.5 font-display text-[1.02rem] font-semibold leading-tight">
                        {highlight.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              )}

              <div className="mt-9 flex flex-wrap items-center gap-3">
                <Link href={buildProductContactUrl(product.name)} className="btn btn-primary">
                  Demander une information
                  <ArrowRight size={15} aria-hidden="true" />
                </Link>
                <a
                  href={buildProductWhatsAppUrl(product.name)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={clsx("btn", paper ? "btn-outline-dark" : "btn-outline text-bone")}
                >
                  <MessageCircle size={15} aria-hidden="true" />
                  WhatsApp
                </a>
              </div>
              <a
                href={site.phoneHref}
                className={clsx(
                  "mono mt-5 inline-flex items-center gap-2 transition-colors",
                  paper ? "text-ink/60 hover:text-ink" : "text-bone/55 hover:text-bone",
                )}
              >
                <Phone size={13} aria-hidden="true" className="text-race" />
                {site.phone}
              </a>
            </div>

            <div className="lg:col-span-6">
              <div
                className={clsx(
                  "relative aspect-[5/4] overflow-hidden border",
                  border,
                  paper
                    ? "bg-[radial-gradient(ellipse_72%_70%_at_50%_46%,#f8f6f0_0%,#e3dfd5_100%)]"
                    : "bg-[radial-gradient(ellipse_66%_66%_at_52%_46%,#24282e_0%,#0b0c0e_100%)]",
                )}
              >
                {product.heroImage && (
                  <Image
                    src={product.heroImage}
                    alt={product.heroImageAlt}
                    fill
                    priority
                    sizes="(min-width: 1024px) 50vw, 92vw"
                    className="object-contain p-6 md:p-10"
                  />
                )}
                <span
                  className={clsx(
                    "mono absolute left-4 top-4 border px-2.5 py-1.5 backdrop-blur-sm md:left-5 md:top-5",
                    paper
                      ? "border-ink/15 bg-paper/80 text-ink/70"
                      : "border-white/15 bg-deep/70 text-bone/70",
                  )}
                >
                  {product.category} · {product.displacement}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ---------------- Galerie ---------------- */}
      {gallery.length > 0 && (
        <section className={clsx("relative py-[clamp(3.5rem,7vw,6.5rem)]", surface)}>
          <div className="shell">
            <div data-reveal className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
              <div>
                <p className={clsx("kicker", paper ? "text-ink/70" : "text-bone/75")}>Galerie</p>
                <h2 className="headline mt-4 text-[clamp(2.2rem,5.6vw,4.8rem)]">
                  En images.
                </h2>
              </div>
              <p className={clsx("max-w-md text-sm leading-relaxed", muted)}>
                Photographies de la {product.name}. Cliquez sur une image pour l’agrandir.
              </p>
            </div>
            <div data-reveal="fade" className="mt-9 md:mt-12">
              <ProductGallery images={gallery} modelName={product.name} theme={product.heroTheme} />
            </div>
          </div>
        </section>
      )}

      {/* ---------------- Description & partis pris ---------------- */}
      <section
        className={clsx(
          "relative overflow-hidden border-y py-[clamp(3.5rem,7vw,6.5rem)]",
          border,
          paper ? "bg-white text-ink" : "bg-carbon text-bone",
        )}
      >
        <div className="shell relative grid gap-10 lg:grid-cols-12 lg:gap-12">
          <div data-reveal className="lg:col-span-5">
            <p className="kicker text-current/70">Le modèle</p>
            <h2 className="headline mt-4 text-[clamp(2.2rem,5.2vw,4.4rem)]">
              Un caractère bien affirmé.
            </h2>
            <p className={clsx("mt-6 text-base leading-relaxed md:text-lg", muted)}>
              {product.description}
            </p>
          </div>

          {designDetails.length > 0 && (
            <div className="lg:col-span-7">
              <p className="kicker text-current/70">Partis pris</p>
              <h3 className="mt-4 font-display text-2xl font-bold tracking-[-0.02em] md:text-3xl">
                Les détails qui font la différence.
              </h3>
              <ol className={clsx("mt-6 border-t", border)}>
                {designDetails.map((detail, index) => (
                  <li
                    key={detail.title}
                    data-reveal="right"
                    data-reveal-delay={String(index * 0.06)}
                    className={clsx("grid grid-cols-[2.6rem_1fr] gap-4 border-b py-5 md:grid-cols-[3.4rem_1fr] md:py-6", border)}
                  >
                    <span className="mono pt-1 text-race">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <div>
                      <h4 className="font-display text-lg font-bold tracking-[-0.01em] md:text-xl">
                        {detail.title}
                      </h4>
                      <p className={clsx("mt-1.5 text-sm leading-relaxed", muted)}>
                        {detail.description}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          )}
        </div>
      </section>

      {/* ---------------- Caractéristiques confirmées ---------------- */}
      {specifications.length > 0 && (
        <section className={clsx("relative py-[clamp(3.5rem,7vw,6.5rem)]", surface)}>
          <div className="shell grid gap-10 lg:grid-cols-12 lg:gap-12">
            <div data-reveal className="lg:col-span-4">
              <p className={clsx("kicker", paper ? "text-ink/70" : "text-bone/75")}>
                Fiche technique
              </p>
              <h2 className="headline mt-4 text-[clamp(2.2rem,5.2vw,4.4rem)]">
                L’essentiel,
                <br />
                vérifié.
              </h2>
              <p className={clsx("mt-5 max-w-sm text-sm leading-relaxed", muted)}>
                Seules les caractéristiques confirmées par BMA Motos sont publiées ci-dessous.
                Les autres informations seront ajoutées après validation.
              </p>
              {product.technicalSheet && (
                <a
                  href={product.technicalSheet.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={clsx("btn mt-7", paper ? "btn-outline-dark" : "btn-outline text-bone")}
                >
                  {product.technicalSheet.label ?? "Télécharger la fiche technique"}
                  <ArrowUpRight size={15} aria-hidden="true" />
                </a>
              )}
            </div>

            <div data-reveal="fade" className="lg:col-span-8">
              <div className={clsx("border-t", border)}>
                {specifications.map((group) => (
                  <div
                    key={group.id}
                    className={clsx(
                      "grid gap-4 border-b py-6 md:grid-cols-[11rem_1fr] md:gap-8 md:py-7",
                      border,
                    )}
                  >
                    <h3 className="font-display text-lg font-bold tracking-[-0.01em] md:text-xl">
                      {group.label}
                    </h3>
                    <dl className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
                      {group.items.map((item) => (
                        <div
                          key={`${group.id}-${item.label}`}
                          className={clsx(
                            "flex items-start justify-between gap-4 border-b pb-3 last:border-b-0 sm:border-b-0 sm:pb-0",
                            border,
                          )}
                        >
                          <dt className={clsx("text-sm", muted)}>{item.label}</dt>
                          <dd className="flex items-center gap-2 text-right text-sm font-semibold">
                            <Check size={13} aria-hidden="true" className="shrink-0 text-race" />
                            {item.value}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ---------------- Coloris confirmés (uniquement si validés) ---------------- */}
      {colours.length > 0 && (
        <section className={clsx("border-t py-[clamp(3rem,6vw,5rem)]", border, surface)}>
          <div className="shell">
            <p className={clsx("kicker", paper ? "text-ink/70" : "text-bone/75")}>Coloris</p>
            <h2 className="headline mt-4 text-[clamp(2rem,4.6vw,3.6rem)]">
              Les teintes disponibles.
            </h2>
            <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {colours.map((colour) => (
                <li key={colour.name} className={clsx("overflow-hidden border", border)}>
                  <div
                    className={clsx(
                      "relative aspect-[4/3]",
                      paper
                        ? "bg-[radial-gradient(ellipse_72%_70%_at_50%_46%,#f8f6f0_0%,#e3dfd5_100%)]"
                        : "bg-[radial-gradient(ellipse_66%_66%_at_52%_46%,#24282e_0%,#0b0c0e_100%)]",
                    )}
                  >
                    <Image
                      src={colour.image}
                      alt={`${product.name} — coloris ${colour.name}`}
                      fill
                      sizes="(min-width: 1024px) 24vw, (min-width: 640px) 46vw, 92vw"
                      className="object-contain p-5"
                    />
                  </div>
                  <p className="px-4 py-3 font-display text-base font-semibold">{colour.name}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* ---------------- Contact produit ---------------- */}
      <section
        className={clsx(
          "relative overflow-hidden border-t py-[clamp(3.5rem,7vw,6rem)]",
          border,
          paper ? "bg-ink text-bone" : "bg-carbon text-bone",
        )}
      >
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(ellipse_55%_80%_at_88%_20%,rgba(225,6,0,0.16),transparent_62%)]"
        />
        <div className="shell relative grid gap-8 lg:grid-cols-12 lg:items-end">
          <div data-reveal className="lg:col-span-7">
            <p className="kicker text-bone/75">Envie d’en savoir plus ?</p>
            <h2 className="headline mt-5 text-[clamp(2.3rem,5.6vw,4.8rem)] text-bone">
              Parlons de la {product.name}.
            </h2>
            <p className="lede mt-5 max-w-xl text-bone/65">
              Disponibilité, équipements, essai ou mise en relation avec un revendeur : notre
              équipe vous répond.
            </p>
          </div>
          <div data-reveal="right" data-reveal-delay="0.08" className="flex flex-col gap-3 lg:col-span-5">
            <Link href={buildProductContactUrl(product.name)} className="btn btn-primary w-full">
              Demander une information
              <ArrowRight size={15} aria-hidden="true" />
            </Link>
            <a
              href={buildProductWhatsAppUrl(product.name)}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-outline w-full text-bone"
            >
              <MessageCircle size={15} aria-hidden="true" />
              Discuter sur WhatsApp
            </a>
            <a
              href={site.phoneHref}
              className="mono mt-1 inline-flex items-center justify-center gap-2 text-bone/60 transition-colors hover:text-bone"
            >
              <Phone size={13} aria-hidden="true" className="text-race" />
              {site.phone}
            </a>
          </div>
        </div>
      </section>

      {/* ---------------- Modèles associés ---------------- */}
      {related.length > 0 && (
        <section className={clsx("border-t py-[clamp(3.5rem,7vw,6rem)]", border, surface)}>
          <div className="shell">
            <div data-reveal className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
              <div>
                <p className={clsx("kicker", paper ? "text-ink/70" : "text-bone/75")}>
                  À découvrir aussi
                </p>
                <h2 className="headline mt-4 text-[clamp(2.1rem,5vw,4.2rem)]">
                  Les autres modèles BMA.
                </h2>
              </div>
              <Link
                href="/motos"
                className={clsx("link-arrow shrink-0", paper ? "text-ink" : "text-bone")}
              >
                Voir toute la gamme
                <ArrowRight size={14} aria-hidden="true" />
              </Link>
            </div>
            <div className="mt-9 grid gap-5 md:grid-cols-2 md:gap-6">
              {related.map((model, index) => (
                <div key={model.slug} data-reveal={index === 0 ? "left" : "right"}>
                  <ModelCard
                    model={model}
                    index={getPublishedMotorcycles().findIndex((item) => item.slug === model.slug)}
                    className="h-full"
                  />
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
