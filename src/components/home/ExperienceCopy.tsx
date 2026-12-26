import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { assemblyPhases } from "@/config/assembly";
import { heroContent } from "@/config/brand";

export const HERO_COPY_INDEX = -1;

/**
 * Bloc de texte synchronisé avec l'expérience (photo ou 3D).
 * `index = -1` correspond à l'accroche d'ouverture (héros), `0..6` aux chapitres.
 */
export default function ExperienceCopy({ index }: { index: number }) {
  if (index < 0) {
    return (
      <div className="phase-copy">
        <p className="kicker text-bone/80">{heroContent.label}</p>
        <h1 className="headline mt-4 text-[clamp(2.55rem,10.5vw,4.1rem)] text-bone md:mt-7 md:text-[clamp(3.4rem,5.6vw,6.6rem)]">
          Un design
          <br />
          qui impose.
        </h1>
        <p className="mt-3 max-w-md text-[0.95rem] leading-relaxed text-bone/65 md:mt-6 md:text-lg">
          {heroContent.subheadline}
        </p>
        <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-4 md:mt-9">
          <Link href={heroContent.ctaHref} className="btn btn-primary">
            {heroContent.cta}
            <ArrowRight size={15} aria-hidden="true" />
          </Link>
          <span className="mono hidden items-center gap-2 text-bone/55 sm:inline-flex">
            <span className="h-1.5 w-1.5 rounded-full bg-race" aria-hidden="true" />
            {heroContent.modelLabel}
          </span>
        </div>
      </div>
    );
  }

  const phase = assemblyPhases[index];
  const isFinal = index === assemblyPhases.length - 1;

  if (isFinal) {
    return (
      <div className="phase-copy">
        <p className="kicker text-bone/75">
          <span className="text-race">{String(phase.number).padStart(2, "0")}</span>
          <span className="text-bone/40">/ {String(assemblyPhases.length).padStart(2, "0")}</span>
          <span className="text-bone/60">— {phase.label}</span>
        </p>
        <h2 className="headline mt-4 text-[clamp(2.5rem,10vw,4.1rem)] text-bone md:mt-6 md:text-[clamp(3.4rem,5.6vw,6.4rem)]">
          BMA Fighter 125
        </h2>
        <p className="mt-3 font-display text-[clamp(1.35rem,5.4vw,1.9rem)] font-bold leading-none tracking-[0.01em] text-race md:mt-5 md:text-[clamp(1.8rem,2.6vw,2.6rem)]">
          {phase.supporting}
        </p>
        <div className="mt-6 flex flex-wrap gap-3 md:mt-9">
          <Link href="/motos/fighter-125" className="btn btn-primary">
            Voir la fiche technique
            <ArrowRight size={15} aria-hidden="true" />
          </Link>
          <Link href="/motos" className="btn btn-outline text-bone">
            Découvrir la gamme
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="phase-copy">
      <p className="kicker text-bone/75">
        <span className="text-race">{String(phase.number).padStart(2, "0")}</span>
        <span className="text-bone/40">/ {String(assemblyPhases.length).padStart(2, "0")}</span>
        <span className="text-bone/60">— {phase.label}</span>
      </p>
      <h2 className="mt-4 font-display text-[clamp(1.95rem,8vw,2.7rem)] font-bold leading-[0.98] tracking-[-0.03em] text-bone md:mt-6 md:text-[clamp(2.5rem,4.2vw,4.3rem)]">
        {phase.heading}
      </h2>
      {phase.supporting && (
        <p className="mt-3 max-w-md text-[0.95rem] leading-relaxed text-bone/65 md:mt-6 md:text-lg">
          {phase.supporting}
        </p>
      )}
      {phase.markers.length > 0 && (
        <ul className="mt-6 hidden flex-wrap gap-x-5 gap-y-2 sm:flex md:mt-8" aria-label="Éléments du chapitre">
          {phase.markers.map((marker) => (
            <li key={marker} className="mono flex items-center gap-2 text-bone/60">
              <span className="h-1 w-1 rounded-full bg-race" aria-hidden="true" />
              {marker}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
