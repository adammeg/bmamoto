import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { heroContent } from "@/config/brand";
import { site } from "@/config/site";

/**
 * Version statique du héros, affichée lorsque l'utilisateur préfère réduire
 * les animations (`prefers-reduced-motion: reduce`). Aucune scroll-story ici :
 * le contenu essentiel reste immédiatement lisible.
 */
export default function StaticHero() {
  return (
    <section
      aria-label="BMA Fighter 125 — Best Moto Advanced"
      className="relative hidden min-h-[100svh] overflow-hidden bg-deep pt-28 pb-16 motion-reduce:block"
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(ellipse_65%_60%_at_72%_45%,rgba(225,6,0,0.12),transparent_62%)]"
      />
      <div aria-hidden="true" className="blueprint-grid absolute inset-0 opacity-60" />

      <div className="shell relative grid items-center gap-10 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <p className="kicker text-bone/80">{heroContent.label}</p>
          <h1 className="headline mt-6 text-[clamp(2.75rem,6vw,6.4rem)] text-bone">
            Un design
            <br />
            qui impose.
          </h1>
          <p className="lede mt-6 max-w-md">{heroContent.subheadline}</p>
          <div className="mt-9 flex flex-wrap items-center gap-4">
            <Link href={heroContent.ctaHref} className="btn btn-primary">
              {heroContent.cta}
              <ArrowRight size={15} aria-hidden="true" />
            </Link>
            <Link href="/motos" className="btn btn-outline text-bone">
              Découvrir la gamme
            </Link>
          </div>
          <p className="mono mt-8 flex flex-wrap items-center gap-x-3 gap-y-2 text-bone/55">
            <span className="h-1.5 w-1.5 rounded-full bg-race" aria-hidden="true" />
            {heroContent.modelLabel}
            <span className="text-bone/30">·</span>
            <a href={site.phoneHref} className="inline-flex items-center gap-1.5 transition-colors hover:text-bone">
              {site.phone}
              <ArrowUpRight size={12} aria-hidden="true" />
            </a>
          </p>
        </div>

        <div className="relative mx-auto w-full max-w-xl lg:col-span-6">
          <Image
            src="/images/fighter-125/fighter-cutout-quarter.png"
            alt="BMA Fighter 125, vue trois-quarts avant"
            width={956}
            height={986}
            sizes="(min-width: 1024px) 46vw, 88vw"
            className="h-auto w-full"
            priority
          />
        </div>
      </div>
    </section>
  );
}
