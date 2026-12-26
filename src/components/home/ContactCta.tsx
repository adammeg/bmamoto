import Link from "next/link";
import { ArrowRight, ArrowUpRight, MapPin, MessageCircle, Phone } from "lucide-react";
import FacebookIcon from "@/components/ui/FacebookIcon";
import { contactSection, partnerSection } from "@/config/brand";
import { sectionIds, site } from "@/config/site";
import { buildContactUrl, buildWhatsAppUrl } from "@/lib/links";

export default function ContactCta() {
  return (
    <section
      id={sectionIds.contact}
      className="relative scroll-mt-20 overflow-hidden border-t border-white/10 bg-carbon py-[clamp(5rem,10vw,9.5rem)] text-bone"
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(ellipse_60%_60%_at_80%_20%,rgba(225,6,0,0.14),transparent_62%)]"
      />
      <div aria-hidden="true" className="blueprint-grid absolute inset-0 opacity-40" />

      <div className="shell relative">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-end">
          <div data-reveal className="lg:col-span-8">
            <p className="kicker text-bone/75">{contactSection.kicker}</p>
            <h2 className="headline mt-5 text-[clamp(2.6rem,7vw,6.4rem)] text-bone">
              Votre prochaine route commence ici.
            </h2>
          </div>
          <div data-reveal="right" data-reveal-delay="0.1" className="lg:col-span-4">
            <p className="lede text-bone/65">{contactSection.subheading}</p>
            <div className="mt-7 flex flex-col gap-3">
              <Link href={contactSection.primaryCtaHref} className="btn btn-primary w-full">
                {contactSection.primaryCta}
                <ArrowRight size={15} aria-hidden="true" />
              </Link>
              <a
                href={buildWhatsAppUrl(contactSection.whatsappMessage)}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-outline w-full text-bone"
              >
                <MessageCircle size={15} aria-hidden="true" />
                {contactSection.secondaryCta}
              </a>
            </div>
          </div>
        </div>

        <div className="mt-14 grid gap-5 md:mt-20 md:grid-cols-3">
          <div data-reveal className="border border-white/10 bg-deep/60 p-6 backdrop-blur-sm md:p-7">
            <Phone size={18} aria-hidden="true" className="text-race" />
            <p className="mono mt-5 text-bone/45">Téléphone</p>
            <a
              href={site.phoneHref}
              className="mt-2 inline-flex items-center gap-2 font-display text-2xl font-bold tracking-[-0.01em] transition-colors hover:text-race"
            >
              {site.phone}
              <ArrowUpRight size={16} aria-hidden="true" />
            </a>
            <p className="mt-3 text-sm leading-relaxed text-bone/55">
              Pour toute question sur un modèle, une disponibilité ou le réseau de revendeurs.
            </p>
          </div>

          <div
            data-reveal
            data-reveal-delay="0.08"
            className="border border-white/10 bg-deep/60 p-6 backdrop-blur-sm md:p-7"
          >
            <MapPin size={18} aria-hidden="true" className="text-race" />
            <p className="mono mt-5 text-bone/45">Adresse</p>
            <address className="mt-2 text-lg font-semibold not-italic leading-snug">
              {site.street}
              <br />
              {site.city}, {site.countryName}
            </address>
            <div className="mt-4 flex flex-wrap gap-x-5 gap-y-3">
              <a
                href={site.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="link-arrow text-bone/80"
              >
                Itinéraire
                <ArrowUpRight size={13} aria-hidden="true" />
              </a>
              <a
                href={site.facebook}
                target="_blank"
                rel="noopener noreferrer"
                className="link-arrow text-bone/80"
              >
                <FacebookIcon size={13} />
                Facebook
              </a>
            </div>
          </div>

          <div
            data-reveal
            data-reveal-delay="0.16"
            className="flex flex-col border border-race/40 bg-race/[0.07] p-6 md:p-7"
          >
            <p className="kicker text-bone/75">{partnerSection.kicker}</p>
            <h3 className="mt-4 font-display text-2xl font-bold leading-tight tracking-[-0.02em]">
              Vous êtes un professionnel du secteur moto ?
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-bone/60">
              Contactez notre équipe pour échanger autour du réseau de distribution BMA.
            </p>
            <div className="mt-auto pt-6">
              <Link
                href={buildContactUrl({ subject: "Partenariat commercial" })}
                className="link-arrow text-bone"
              >
                {partnerSection.cta}
                <ArrowUpRight size={14} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
