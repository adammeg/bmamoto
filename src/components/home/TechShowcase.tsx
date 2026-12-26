import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Check, Minus } from "lucide-react";
import { clsx } from "clsx";
import { technologySection } from "@/config/brand";
import { sectionIds } from "@/config/site";
import {
  getApprovedKeyHighlights,
  getApprovedSpecifications,
  getPublishedMotorcycles,
} from "@/lib/motorcycles";
import type { PublishedMotorcycle } from "@/types/motorcycle";

interface FeatureRow {
  slug: string;
  eyebrow: string;
  title: string;
  text: string;
  image: string;
  imageAlt: string;
}

const featureRows: FeatureRow[] = [
  {
    slug: "fighter-125",
    eyebrow: "BMA Fighter 125 — Éclairage",
    title: "Signature lumineuse en X",
    text: "Un éclairage avant LED en X, complété par un phare central et deux feux auxiliaires intégrés à la face avant. Une signature immédiatement reconnaissable, qui affirme le caractère de la Fighter.",
    image: "/images/fighter-125/detail-signature.jpg",
    imageAlt: "Face avant de la BMA Fighter 125 et sa signature lumineuse en X",
  },
  {
    slug: "tdm-plus-125",
    eyebrow: "BMA TDM+ 125 — Freinage",
    title: "Freinage double disque CBS",
    text: "Un freinage à double disque associé au système combiné CBS, pour davantage de sérénité au quotidien.",
    image: "/images/tdm-plus-125/detail-cbs.jpg",
    imageAlt: "Détail du freinage CBS de la BMA TDM+ 125",
  },
];

function findApprovedValue(model: PublishedMotorcycle, label: string): string | undefined {
  for (const group of getApprovedSpecifications(model)) {
    const item = group.items.find((entry) => entry.label === label);
    if (item) return item.value;
  }
  return getApprovedKeyHighlights(model).find((entry) => entry.label === label)?.value;
}

export default function TechShowcase() {
  const models = getPublishedMotorcycles();
  const fighter = models.find((model) => model.slug === "fighter-125");
  const tdm = models.find((model) => model.slug === "tdm-plus-125");

  const matrixRows: Array<{
    label: string;
    values: Array<string | undefined>;
  }> =
    fighter && tdm
      ? [
          {
            label: "Cylindrée",
            values: [
              findApprovedValue(fighter, "Cylindrée"),
              findApprovedValue(tdm, "Cylindrée"),
            ],
          },
          {
            label: "Éclairage",
            values: [
              findApprovedValue(fighter, "Éclairage avant"),
              findApprovedValue(tdm, "Éclairage"),
            ],
          },
          {
            label: "Freinage",
            values: [undefined, findApprovedValue(tdm, "Système de freinage")],
          },
          {
            label: "Tableau de bord",
            values: [undefined, findApprovedValue(tdm, "Tableau de bord")],
          },
          {
            label: "Port USB",
            values: [undefined, findApprovedValue(tdm, "Port USB")],
          },
        ]
      : [];

  return (
    <section
      id={sectionIds.technologie}
      className="relative scroll-mt-20 overflow-hidden border-y border-white/10 bg-carbon py-[clamp(5rem,10vw,9.5rem)] text-bone"
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(ellipse_50%_40%_at_85%_0%,rgba(225,6,0,0.10),transparent_65%)]"
      />
      <div className="shell relative">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <div data-reveal className="lg:col-span-8">
            <p className="kicker text-bone/75">{technologySection.kicker}</p>
            <h2 className="headline mt-5 text-[clamp(2.3rem,6.6vw,5.6rem)] text-bone">
              La technologie au service de votre mobilité.
            </h2>
          </div>
          <div data-reveal data-reveal-delay="0.1" className="lg:col-span-4">
            <p className="lede text-bone/65">{technologySection.intro}</p>
          </div>
        </div>

        {/* Dossiers équipements */}
        <div className="mt-14 flex flex-col gap-16 md:mt-20 md:gap-24">
          {featureRows.map((row, index) => {
            const model = models.find((entry) => entry.slug === row.slug);
            if (!model) return null;
            const chips = getApprovedKeyHighlights(model)
              .map((entry) => entry.value)
              .slice(0, 4);
            const reversed = index % 2 === 1;

            return (
              <article key={row.slug} className="grid items-center gap-8 lg:grid-cols-12 lg:gap-14">
                <div
                  data-reveal={reversed ? "right" : "left"}
                  className={clsx(
                    "relative aspect-[4/3] overflow-hidden border border-white/10 bg-[radial-gradient(ellipse_70%_70%_at_50%_45%,#22262c_0%,#0a0b0d_100%)] lg:col-span-7",
                    reversed && "lg:order-2",
                  )}
                >
                  <Image
                    src={row.image}
                    alt={row.imageAlt}
                    fill
                    sizes="(min-width: 1024px) 58vw, 92vw"
                    className="object-cover transition-transform duration-700 ease-out hover:scale-[1.03]"
                  />
                  <span className="mono absolute left-5 top-5 border border-white/15 bg-deep/70 px-2.5 py-1.5 text-bone/70 backdrop-blur-sm">
                    {row.eyebrow}
                  </span>
                </div>

                <div
                  data-reveal={reversed ? "left" : "right"}
                  data-reveal-delay="0.08"
                  className={clsx("lg:col-span-5", reversed && "lg:order-1")}
                >
                  <p className="mono text-race">0{index + 1} — Équipement confirmé</p>
                  <h3 className="mt-4 font-display text-[clamp(2rem,3.6vw,3.4rem)] font-bold leading-[0.98] tracking-[-0.03em]">
                    {row.title}
                  </h3>
                  <p className="mt-5 max-w-md text-base leading-relaxed text-bone/65">{row.text}</p>

                  {chips.length > 0 && (
                    <ul className="mt-7 flex flex-wrap gap-2" aria-label={`Équipements confirmés — ${model.name}`}>
                      {chips.map((chip) => (
                        <li
                          key={chip}
                          className="mono inline-flex items-center gap-2 border border-white/12 px-3 py-2 text-[0.6rem] text-bone/70"
                        >
                          <Check size={12} aria-hidden="true" className="text-race" />
                          {chip}
                        </li>
                      ))}
                    </ul>
                  )}

                  <div className="mt-8">
                    <Link href={`/motos/${model.slug}`} className="link-arrow text-bone">
                      Découvrir la {model.name}
                      <ArrowUpRight size={14} aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {/* Matrice des équipements confirmés */}
        {matrixRows.length > 0 && fighter && tdm && (
          <div data-reveal className="mt-20 md:mt-28">
            <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
              <h3 className="font-display text-2xl font-bold tracking-[-0.02em] md:text-3xl">
                {technologySection.matrixTitle}
              </h3>
              <p className="max-w-md text-sm leading-relaxed text-bone/50">{technologySection.matrixNote}</p>
            </div>

            <div className="mt-7 overflow-x-auto border border-white/10">
              <table className="w-full min-w-[620px] border-collapse text-left">
                <caption className="sr-only">
                  Équipements confirmés par modèle : {fighter.name} et {tdm.name}
                </caption>
                <thead>
                  <tr className="border-b border-white/10 bg-white/[0.03]">
                    <th scope="col" className="mono px-5 py-4 text-bone/45 md:px-7">
                      Équipement
                    </th>
                    <th scope="col" className="px-5 py-4 font-display text-lg font-bold text-bone md:px-7">
                      {fighter.name}
                    </th>
                    <th scope="col" className="px-5 py-4 font-display text-lg font-bold text-bone md:px-7">
                      {tdm.name}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {matrixRows.map((row) => (
                    <tr key={row.label} className="border-b border-white/10 last:border-b-0">
                      <th scope="row" className="px-5 py-5 text-sm font-medium text-bone/75 md:px-7">
                        {row.label}
                      </th>
                      {row.values.map((value, columnIndex) => (
                        <td key={columnIndex} className="px-5 py-5 md:px-7">
                          {value ? (
                            <span className="inline-flex items-center gap-2.5 text-sm text-bone">
                              <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-race/15 text-race">
                                <Check size={12} aria-hidden="true" />
                              </span>
                              {value}
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-2.5 text-sm text-bone/35">
                              <Minus size={14} aria-hidden="true" />
                              <span aria-label="Non communiqué">Non communiqué</span>
                            </span>
                          )}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
