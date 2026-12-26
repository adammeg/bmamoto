import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { clsx } from "clsx";
import type { PublishedMotorcycle } from "@/types/motorcycle";
import { getApprovedKeyHighlights } from "@/lib/motorcycles";

interface ModelCardProps {
  model: PublishedMotorcycle;
  index: number;
  className?: string;
}

/** Carte modèle réutilisée sur l'accueil, le catalogue et les pages produit. */
export default function ModelCard({ model, index, className }: ModelCardProps) {
  const paper = model.heroTheme === "paper";
  const highlights = getApprovedKeyHighlights(model).slice(0, 3);

  return (
    <article
      className={clsx(
        "group relative flex flex-col overflow-hidden border transition-colors duration-500 focus-within:ring-2 focus-within:ring-race focus-within:ring-offset-2 focus-within:ring-offset-deep",
        paper
          ? "border-ink/10 bg-paper text-ink focus-within:ring-offset-paper"
          : "border-white/10 bg-carbon text-bone",
        className,
      )}
    >
      <div
        className={clsx(
          "relative aspect-[5/4] overflow-hidden",
          paper
            ? "bg-[radial-gradient(ellipse_72%_70%_at_50%_46%,#f8f6f0_0%,#e3dfd5_100%)]"
            : "bg-[radial-gradient(ellipse_66%_66%_at_52%_46%,#24282e_0%,#0b0c0e_100%)]",
        )}
      >
        <span
          className={clsx(
            "mono absolute left-5 top-5 z-10 text-[0.62rem]",
            paper ? "text-ink/50" : "text-bone/45",
          )}
        >
          {String(index + 1).padStart(2, "0")}
        </span>
        <span
          className={clsx(
            "mono absolute right-5 top-5 z-10 text-[0.62rem]",
            paper ? "text-ink/50" : "text-bone/45",
          )}
        >
          {model.category} · {model.displacement}
        </span>
        {model.heroImage && (
          <Image
            src={model.heroImage}
            alt={model.heroImageAlt}
            fill
            sizes="(min-width: 768px) 46vw, 92vw"
            className="object-contain p-6 transition-transform duration-700 ease-out group-hover:scale-[1.04] md:p-8"
          />
        )}
      </div>

      <div className="flex flex-1 flex-col p-6 md:p-8">
        <p className={clsx("mono text-[0.62rem]", paper ? "text-ink/50" : "text-bone/45")}>
          {model.heroKicker}
        </p>
        <h3 className="mt-2 font-display text-[1.75rem] font-bold leading-none tracking-[-0.02em] md:text-[2.1rem]">
          <Link
            href={`/motos/${model.slug}`}
            className="outline-none after:absolute after:inset-0 after:z-20 after:content-['']"
          >
            {model.name}
          </Link>
        </h3>
        <p
          className={clsx(
            "mt-3 text-sm leading-relaxed",
            paper ? "text-ink/65" : "text-bone/60",
          )}
        >
          {model.shortDescription}
        </p>

        {highlights.length > 0 && (
          <ul className="mt-6 flex flex-wrap gap-2" aria-label={`Points clés ${model.name}`}>
            {highlights.map((highlight) => (
              <li
                key={highlight.label}
                className={clsx(
                  "mono border px-2.5 py-1.5 text-[0.58rem]",
                  paper ? "border-ink/15 text-ink/70" : "border-white/12 text-bone/65",
                )}
              >
                <span className="sr-only">{highlight.label} : </span>
                {highlight.value}
              </li>
            ))}
          </ul>
        )}

        <div className="mt-auto flex items-center justify-between gap-4 pt-8">
          <span
            className={clsx(
              "inline-flex items-center gap-2 border-b pb-1 font-mono text-[0.68rem] font-medium uppercase tracking-[0.14em]",
              paper ? "border-ink/25 text-ink" : "border-bone/25 text-bone",
            )}
          >
            Découvrir {model.name}
            <ArrowUpRight size={13} aria-hidden="true" />
          </span>
          <span
            aria-hidden="true"
            className={clsx(
              "inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border transition-colors duration-300",
              paper
                ? "border-ink/20 group-hover:border-ink group-hover:bg-ink group-hover:text-paper"
                : "border-white/15 group-hover:border-race group-hover:bg-race group-hover:text-white",
            )}
          >
            <ArrowUpRight size={17} />
          </span>
        </div>
      </div>
    </article>
  );
}
