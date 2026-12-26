import { clsx } from "clsx";

/**
 * Logo typographique BMA Motos.
 *
 * Aucun logo vectoriel officiel n'a été fourni : ce composant constitue une
 * identité temporaire (chevron « A » ouvert à apex rouge + mot-symbole).
 * Il doit être remplacé par le logo officiel dès sa transmission par BMA Motos
 * (voir docs/MISSING_ASSETS.md).
 */
export function BmaMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 44 44"
      fill="none"
      aria-hidden="true"
      focusable="false"
      className={clsx("shrink-0", className)}
    >
      <path
        d="M5 39 22 6l17 33"
        stroke="currentColor"
        strokeWidth="4.6"
        strokeLinejoin="miter"
        strokeLinecap="square"
      />
      <path d="M22 22.5 31.6 39H12.4L22 22.5Z" fill="#E10600" />
      <path d="M19.1 39 22 33.1 24.9 39" stroke="#080808" strokeWidth="1.6" />
    </svg>
  );
}

interface BmaLogoProps {
  className?: string;
  markClassName?: string;
  /** Masque le mot « MOTOS » (utile dans les espaces très réduits). */
  compact?: boolean;
}

export default function BmaLogo({ className, markClassName, compact = false }: BmaLogoProps) {
  return (
    <span className={clsx("inline-flex items-center gap-2.5", className)} aria-label="BMA Motos">
      <BmaMark className={clsx("h-9 w-9", markClassName)} />
      <span className="flex flex-col leading-none" aria-hidden="true">
        <span className="font-display text-[1.32rem] font-bold tracking-[0.02em]">
          BMA<span className="text-race">.</span>
        </span>
        {!compact && (
          <span className="mono mt-1 text-[0.55rem] tracking-[0.36em] opacity-70">Motos</span>
        )}
      </span>
    </span>
  );
}
