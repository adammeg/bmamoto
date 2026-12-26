import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export const metadata: Metadata = {
  title: "Page introuvable",
  description: "La page demandée est introuvable sur le site BMA Motos.",
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <section className="relative flex min-h-[100svh] items-center overflow-hidden bg-deep pt-20 text-bone">
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(ellipse_60%_60%_at_75%_45%,rgba(225,6,0,0.15),transparent_62%)]"
      />
      <div aria-hidden="true" className="blueprint-grid absolute inset-0 opacity-60" />
      <span
        aria-hidden="true"
        className="outline-text pointer-events-none absolute -right-4 top-1/2 hidden -translate-y-1/2 select-none font-display text-[34vw] font-bold leading-none tracking-[-0.07em] md:block"
      >
        404
      </span>

      <div className="shell relative py-20">
        <p className="kicker text-bone/75">Erreur 404</p>
        <p className="mt-6 font-display text-[clamp(4.5rem,18vw,12rem)] font-bold leading-[0.82] tracking-[-0.06em] text-race md:hidden">
          404
        </p>
        <h1 className="headline mt-4 max-w-3xl text-[clamp(2.4rem,6vw,5.6rem)] text-bone md:mt-6">
          Cette page a pris la route.
        </h1>
        <p className="lede mt-6 max-w-xl text-bone/65">
          La page que vous recherchez n’existe pas ou a été déplacée. Revenez à l’accueil ou
          explorez la gamme BMA Motos.
        </p>
        <div className="mt-9 flex flex-wrap gap-3">
          <Link href="/" className="btn btn-primary">
            Retour à l’accueil
            <ArrowRight size={15} aria-hidden="true" />
          </Link>
          <Link href="/motos" className="btn btn-outline text-bone">
            Découvrir la gamme
          </Link>
        </div>
        <p className="mono mt-10 text-bone/40">
          Besoin d’aide ?{" "}
          <Link href="/contact" className="text-bone underline decoration-bone/30 underline-offset-4 transition-colors hover:text-race">
            Contactez BMA Motos
          </Link>
        </p>
      </div>
    </section>
  );
}
