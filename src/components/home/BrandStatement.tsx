import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { brandSection } from "@/config/brand";
import { sectionIds } from "@/config/site";

const pillarCopy: Record<string, string> = {
  Importation:
    "BMA Motos importe des motos et scooters sélectionnés pour le marché tunisien.",
  Distribution:
    "Les modèles de la gamme BMA sont distribués en Tunisie sous l’enseigne BMA Motos.",
  "Réseau de revendeurs partenaires":
    "Des revendeurs partenaires participent au développement du réseau BMA à travers le pays.",
};

export default function BrandStatement() {
  return (
    <section
      id={sectionIds.marque}
      className="relative scroll-mt-20 overflow-hidden bg-deep py-[clamp(5rem,10vw,9.5rem)] text-bone"
    >
      <span
        aria-hidden="true"
        className="outline-text pointer-events-none absolute -right-6 top-1/2 hidden -translate-y-1/2 select-none font-display text-[26vw] font-bold leading-none tracking-[-0.06em] md:block"
      >
        BMA
      </span>
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(ellipse_45%_55%_at_15%_40%,rgba(225,6,0,0.08),transparent_65%)]"
      />

      <div className="shell relative grid gap-12 lg:grid-cols-12 lg:gap-10">
        <div data-reveal className="lg:col-span-7">
          <p className="kicker text-bone/75">{brandSection.kicker}</p>
          <h2 className="headline mt-5 text-[clamp(2.5rem,6.6vw,6rem)] text-bone">
            Une nouvelle vision de la mobilité.
          </h2>
          <p className="lede mt-7 max-w-xl text-bone/65">{brandSection.description}</p>
          <div className="mt-9">
            <Link href={brandSection.ctaHref} className="btn btn-outline text-bone">
              {brandSection.cta}
              <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>
        </div>

        <div className="lg:col-span-5 lg:pl-6">
          <ol className="border-t border-white/10">
            {brandSection.pillars.map((pillar, index) => (
              <li
                key={pillar}
                data-reveal="right"
                data-reveal-delay={String(index * 0.08)}
                className="grid grid-cols-[3rem_1fr] gap-4 border-b border-white/10 py-6 md:grid-cols-[4rem_1fr] md:py-7"
              >
                <span className="mono pt-1 text-race">0{index + 1}</span>
                <div>
                  <h3 className="font-display text-xl font-bold tracking-[-0.01em] md:text-2xl">{pillar}</h3>
                  <p className="mt-2 max-w-sm text-sm leading-relaxed text-bone/55">
                    {pillarCopy[pillar] ?? ""}
                  </p>
                </div>
              </li>
            ))}
          </ol>
          <p className="mono mt-6 text-bone/35">Best Moto Advanced — Tunisie</p>
        </div>
      </div>
    </section>
  );
}
