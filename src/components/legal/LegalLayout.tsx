import type { ReactNode } from "react";
import Breadcrumbs from "@/components/ui/Breadcrumbs";

interface LegalLayoutProps {
  kicker: string;
  title: string;
  lede: string;
  updated?: string;
  children: ReactNode;
}

/** Gabarit commun aux pages légales (mentions légales, confidentialité). */
export default function LegalLayout({ kicker, title, lede, updated, children }: LegalLayoutProps) {
  return (
    <div className="relative bg-deep pt-20 text-bone">
      <section className="relative overflow-hidden border-b border-white/10">
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(ellipse_55%_70%_at_85%_10%,rgba(225,6,0,0.12),transparent_62%)]"
        />
        <div aria-hidden="true" className="blueprint-grid absolute inset-0 opacity-50" />
        <div className="shell relative py-14 md:py-20">
          <Breadcrumbs
            items={[{ name: "Accueil", href: "/" }, { name: title }]}
            className="mb-10"
          />
          <p className="kicker text-bone/75">{kicker}</p>
          <h1 className="headline mt-5 max-w-4xl text-[clamp(2.4rem,6.6vw,5.4rem)] text-bone">
            {title}
          </h1>
          <p className="lede mt-6 max-w-2xl text-bone/65">{lede}</p>
          {updated && <p className="mono mt-7 text-bone/35">{updated}</p>}
        </div>
      </section>

      <section className="py-[clamp(3rem,6vw,5.5rem)]">
        <div className="shell">
          <div className="max-w-3xl space-y-10 text-[0.95rem] leading-relaxed text-bone/70 [&_a]:text-bone [&_a]:underline [&_a]:decoration-bone/30 [&_a]:underline-offset-4 hover:[&_a]:text-race [&_h2]:font-display [&_h2]:text-[1.6rem] [&_h2]:font-bold [&_h2]:leading-tight [&_h2]:tracking-[-0.02em] [&_h2]:text-bone [&_li]:pl-1 [&_strong]:font-semibold [&_strong]:text-bone/90 [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-5 md:[&_h2]:text-[1.9rem] md:[&_p]:text-base [&_section>h2:first-child]:mt-0 [&_section]:space-y-4">
            {children}
          </div>
        </div>
      </section>
    </div>
  );
}
