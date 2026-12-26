import Link from "next/link";
import { ArrowUpRight, MapPin, Phone } from "lucide-react";
import BmaLogo from "@/components/ui/BmaLogo";
import FacebookIcon from "@/components/ui/FacebookIcon";
import CurrentYear from "@/components/layout/CurrentYear";
import { legalPages, navigation, site } from "@/config/site";
import { getPublishedMotorcycles } from "@/lib/motorcycles";
import { buildWhatsAppUrl } from "@/lib/links";

export default function Footer() {
  const models = getPublishedMotorcycles();

  return (
    <footer className="relative overflow-hidden border-t border-white/10 bg-deep text-bone">
      <div className="blueprint-grid pointer-events-none absolute inset-0 opacity-50" aria-hidden="true" />
      <div className="shell relative">
        <div className="grid gap-12 py-16 md:grid-cols-12 md:gap-8 md:py-20">
          <div className="md:col-span-5 lg:col-span-4">
            <Link href="/" aria-label="BMA Motos — Accueil" className="inline-flex">
              <BmaLogo markClassName="h-10 w-10" />
            </Link>
            <p className="mt-6 max-w-sm text-sm leading-relaxed text-bone/60">
              Best Moto Advanced. Une nouvelle vision de la mobilité : importation et distribution
              de motos et scooters en Tunisie.
            </p>
            <p className="mono mt-6 text-[0.62rem] text-bone/40">
              {site.legalName}
            </p>
          </div>

          <nav aria-label="Navigation de pied de page" className="md:col-span-3 lg:col-span-2">
            <h2 className="mono text-bone/40">Navigation</h2>
            <ul className="mt-5 space-y-3">
              {navigation.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="inline-flex items-center gap-1.5 text-sm text-bone/75 transition-colors hover:text-race"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Modèles BMA" className="md:col-span-4 lg:col-span-3">
            <h2 className="mono text-bone/40">Nos modèles</h2>
            <ul className="mt-5 space-y-3">
              {models.map((model) => (
                <li key={model.slug}>
                  <Link
                    href={`/motos/${model.slug}`}
                    className="group inline-flex items-center gap-1.5 text-sm text-bone/75 transition-colors hover:text-race"
                  >
                    {model.name}
                    <ArrowUpRight
                      size={13}
                      aria-hidden="true"
                      className="opacity-50 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="md:col-span-12 lg:col-span-3">
            <h2 className="mono text-bone/40">Contact</h2>
            <ul className="mt-5 space-y-4 text-sm text-bone/75">
              <li className="flex gap-3">
                <MapPin size={16} aria-hidden="true" className="mt-0.5 shrink-0 text-race" />
                <address className="not-italic leading-relaxed">
                  {site.street}
                  <br />
                  {site.city}, {site.countryName}
                </address>
              </li>
              <li className="flex items-center gap-3">
                <Phone size={16} aria-hidden="true" className="shrink-0 text-race" />
                <a href={site.phoneHref} className="transition-colors hover:text-race">
                  {site.phone}
                </a>
              </li>
              <li className="flex items-center gap-3">
                <FacebookIcon size={16} className="shrink-0 text-race" />
                <a
                  href={site.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="transition-colors hover:text-race"
                >
                  Facebook — BMA Motos
                </a>
              </li>
            </ul>
            <a
              href={buildWhatsAppUrl("Bonjour BMA Motos, je souhaite obtenir plus d'informations sur vos modèles.")}
              target="_blank"
              rel="noopener noreferrer"
              className="link-arrow mt-6 text-bone/80"
            >
              Discuter sur WhatsApp
              <ArrowUpRight size={14} aria-hidden="true" />
            </a>
          </div>
        </div>

        <div className="flex flex-col gap-4 border-t border-white/10 py-7 text-xs text-bone/45 md:flex-row md:items-center md:justify-between">
          <p>
            © <CurrentYear /> {site.name} — Tous droits réservés.
          </p>
          <ul className="flex flex-wrap items-center gap-x-5 gap-y-2">
            {legalPages.map((page) => (
              <li key={page.href}>
                <Link href={page.href} className="underline-offset-4 transition-colors hover:text-bone hover:underline">
                  {page.label}
                </Link>
              </li>
            ))}
          </ul>
          {site.agency.visible && (
            <p>
              Conception et développement :{" "}
              <a
                href={site.agency.url}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-bone/75 underline-offset-4 transition-colors hover:text-race hover:underline"
              >
                {site.agency.name}
              </a>
            </p>
          )}
        </div>
      </div>
    </footer>
  );
}
