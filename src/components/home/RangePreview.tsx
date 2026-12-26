import Link from "next/link";
import { ArrowRight } from "lucide-react";
import ModelCard from "@/components/motos/ModelCard";
import { rangeSection } from "@/config/brand";
import { sectionIds } from "@/config/site";
import { getPublishedMotorcycles } from "@/lib/motorcycles";

export default function RangePreview() {
  const models = getPublishedMotorcycles();

  return (
    <section id={sectionIds.gamme} className="relative scroll-mt-20 bg-deep py-[clamp(5rem,10vw,9.5rem)]">
      <div className="shell">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div data-reveal className="max-w-3xl">
            <p className="kicker text-bone/75">{rangeSection.kicker}</p>
            <h2 className="headline mt-5 text-[clamp(2.5rem,7.4vw,6.4rem)] text-bone">
              Trouvez votre
              <br />
              caractère.
            </h2>
          </div>
          <div data-reveal data-reveal-delay="0.1" className="max-w-sm lg:pb-2 lg:text-right">
            <p className="lede text-bone/65">{rangeSection.subheading}</p>
            <Link href={rangeSection.ctaHref} className="link-arrow mt-6 text-bone">
              {rangeSection.cta}
              <ArrowRight size={14} aria-hidden="true" />
            </Link>
          </div>
        </div>

        <div className="mt-12 grid gap-5 md:mt-16 md:grid-cols-2 md:gap-6">
          {models.map((model, index) => (
            <div key={model.slug} data-reveal={index === 0 ? "left" : "right"}>
              <ModelCard model={model} index={index} className="h-full" />
            </div>
          ))}
        </div>

        <p className="mono mt-8 text-bone/35">
          Modèles présentés en Tunisie · Caractéristiques confirmées uniquement
        </p>
      </div>
    </section>
  );
}
