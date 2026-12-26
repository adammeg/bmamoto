"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

type RevealVariant = "up" | "fade" | "clip" | "left" | "right";

const FROM_STATE: Record<RevealVariant, gsap.TweenVars> = {
  up: { opacity: 0, y: 40 },
  fade: { opacity: 0 },
  clip: { opacity: 0, clipPath: "inset(0 0 100% 0)" },
  left: { opacity: 0, x: -48 },
  right: { opacity: 0, x: 48 },
};

const TO_STATE: Record<RevealVariant, gsap.TweenVars> = {
  up: { opacity: 1, y: 0 },
  fade: { opacity: 1 },
  clip: { opacity: 1, clipPath: "inset(0 0 0% 0)" },
  left: { opacity: 1, x: 0 },
  right: { opacity: 1, x: 0 },
};

/**
 * Révélations au défilement (GSAP ScrollTrigger) pour tous les éléments
 * portant `data-reveal` dans la page courante.
 *
 * - Désactivé si `prefers-reduced-motion: reduce`.
 * - Les éléments déjà visibles au chargement restent affichés sans animation.
 * - Chaque élément est animé une seule fois (`once`).
 */
export default function ScrollReveal() {
  const pathname = usePathname();

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      const elements = gsap.utils.toArray<HTMLElement>("[data-reveal]");
      elements.forEach((el) => {
        const rect = el.getBoundingClientRect();
        // Déjà visible dans le premier écran : pas d'animation, pas de flash.
        if (rect.top < window.innerHeight * 0.92) return;

        const raw = el.dataset.reveal ?? "up";
        const variant: RevealVariant =
          raw === "fade" || raw === "clip" || raw === "left" || raw === "right" ? raw : "up";
        const delay = Math.min(0.6, Math.max(0, Number(el.dataset.revealDelay ?? 0) || 0));

        gsap.fromTo(
          el,
          { ...FROM_STATE[variant] },
          {
            ...TO_STATE[variant],
            duration: 1,
            delay,
            ease: "power3.out",
            scrollTrigger: {
              trigger: el,
              start: "top 88%",
              once: true,
            },
          },
        );
      });
    });

    const refreshTimer = window.setTimeout(() => ScrollTrigger.refresh(), 350);

    return () => {
      window.clearTimeout(refreshTimer);
      ctx.revert();
    };
  }, [pathname]);

  return null;
}
