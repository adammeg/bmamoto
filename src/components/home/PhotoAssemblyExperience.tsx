"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { assemblyPhases } from "@/config/assembly";
import { sectionIds } from "@/config/site";
import { getPhaseIndex } from "@/lib/assembly-engine";
import { getStageState, type StageFrame } from "@/lib/photo-stage";
import ExperienceCopy, { HERO_COPY_INDEX } from "./ExperienceCopy";
import {
  ChapterNav,
  ExperienceProgress,
  ScrollCue,
  SkipExperienceButton,
} from "./ExperienceChrome";
import StaticHero from "./StaticHero";

/** En dessous de ce seuil de progression, l'accroche d'ouverture reste affichée. */
const COPY_SWITCH = 0.03;

const STAGE_AREA =
  "absolute inset-x-0 bottom-0 top-[43%] md:inset-y-0 md:left-auto md:right-0 md:top-0 md:w-[60%]";

const LAYER_WRAP = "absolute inset-0 flex items-center justify-center will-change-[opacity]";

function applyLayer(wrap: HTMLDivElement | null, box: HTMLDivElement | null, frame: StageFrame) {
  if (!wrap || !box) return;
  wrap.style.opacity = frame.opacity.toFixed(3);
  wrap.style.visibility = frame.opacity <= 0.004 ? "hidden" : "visible";
  box.style.transform = `translate3d(${frame.x.toFixed(3)}%, ${frame.y.toFixed(3)}%, 0) scale(${frame.scale.toFixed(4)}) rotate(${frame.rotate.toFixed(2)}deg)`;
}

/**
 * Expérience « photo » de la BMA Fighter 125 (mode de production par défaut).
 *
 * Une section de 500svh (desktop) / 380svh (mobile) contient une scène
 * collante de 100svh. Un unique ScrollTrigger scrubé pilote, image par image,
 * la chorégraphie de `getStageState(progress)` : trois photographies réelles
 * (trois-quarts, gros plan, face avant) se relaient pour raconter les sept
 * chapitres, avec allumage progressif de la signature lumineuse.
 *
 * Les styles sont écrits directement dans le DOM (aucun re-render par frame) ;
 * seul le chapitre actif met à jour React.
 */
export default function PhotoAssemblyExperience() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const sideWrapRef = useRef<HTMLDivElement | null>(null);
  const sideBoxRef = useRef<HTMLDivElement | null>(null);
  const quarterWrapRef = useRef<HTMLDivElement | null>(null);
  const quarterBoxRef = useRef<HTMLDivElement | null>(null);
  const frontWrapRef = useRef<HTMLDivElement | null>(null);
  const frontBoxRef = useRef<HTMLDivElement | null>(null);
  const lightsRef = useRef<HTMLDivElement | null>(null);
  const blueprintRef = useRef<HTMLDivElement | null>(null);
  const progressRef = useRef<HTMLDivElement | null>(null);
  const parallaxRef = useRef<HTMLDivElement | null>(null);

  const [copyIndex, setCopyIndex] = useState<number>(HERO_COPY_INDEX);
  const [chapterIndex, setChapterIndex] = useState(0);
  const copyIndexRef = useRef<number>(HERO_COPY_INDEX);
  const chapterIndexRef = useRef(0);

  const applyProgress = useCallback((raw: number) => {
    const progress = Math.min(1, Math.max(0, raw));
    const state = getStageState(progress);

    applyLayer(sideWrapRef.current, sideBoxRef.current, state.layers.side);
    applyLayer(quarterWrapRef.current, quarterBoxRef.current, state.layers.quarter);
    applyLayer(frontWrapRef.current, frontBoxRef.current, state.layers.front);

    if (lightsRef.current) lightsRef.current.style.opacity = state.lights.toFixed(3);
    if (blueprintRef.current) blueprintRef.current.style.opacity = state.blueprint.toFixed(3);
    if (progressRef.current) progressRef.current.style.transform = `scaleX(${progress.toFixed(4)})`;

    const nextCopy = progress < COPY_SWITCH ? HERO_COPY_INDEX : getPhaseIndex(progress);
    if (nextCopy !== copyIndexRef.current) {
      copyIndexRef.current = nextCopy;
      setCopyIndex(nextCopy);
    }

    const nextChapter = getPhaseIndex(progress);
    if (nextChapter !== chapterIndexRef.current) {
      chapterIndexRef.current = nextChapter;
      setChapterIndex(nextChapter);
    }
  }, []);

  // Pilote le scrub du scroll.
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: section,
        start: "top top",
        end: "bottom bottom",
        scrub: 0.4,
        invalidateOnRefresh: true,
        onUpdate: (self) => applyProgress(self.progress),
        onRefresh: (self) => applyProgress(self.progress),
      });
    }, section);

    applyProgress(0);

    // Les polices et images peuvent décaler la mise en page après le premier rendu.
    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener("load", refresh);
    const fontReady = document.fonts?.ready;
    fontReady?.then(refresh).catch(() => undefined);

    return () => {
      window.removeEventListener("load", refresh);
      ctx.revert();
    };
  }, [applyProgress]);

  // Parallaxe légère du véhicule sous le pointeur (désactivée sur tactile / mouvement réduit).
  useEffect(() => {
    const section = sectionRef.current;
    const stage = parallaxRef.current;
    if (!section || !stage) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (window.matchMedia("(hover: none)").matches) return;

    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    let raf = 0;

    const tick = () => {
      currentX += (targetX - currentX) * 0.08;
      currentY += (targetY - currentY) * 0.08;
      stage.style.transform = `translate3d(${currentX.toFixed(2)}px, ${currentY.toFixed(2)}px, 0)`;
      if (Math.abs(targetX - currentX) > 0.05 || Math.abs(targetY - currentY) > 0.05) {
        raf = window.requestAnimationFrame(tick);
      } else {
        raf = 0;
      }
    };

    const kick = () => {
      if (!raf) raf = window.requestAnimationFrame(tick);
    };

    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      targetX = -((event.clientX / window.innerWidth) - 0.5) * 22;
      targetY = -((event.clientY / window.innerHeight) - 0.5) * 12;
      kick();
    };

    const onLeave = () => {
      targetX = 0;
      targetY = 0;
      kick();
    };

    section.addEventListener("pointermove", onMove);
    section.addEventListener("pointerleave", onLeave);
    return () => {
      section.removeEventListener("pointermove", onMove);
      section.removeEventListener("pointerleave", onLeave);
      if (raf) window.cancelAnimationFrame(raf);
      stage.style.transform = "";
    };
  }, []);

  const scrollToChapter = useCallback((index: number) => {
    const section = sectionRef.current;
    if (!section) return;
    const phase = assemblyPhases[index];
    const targetProgress = Math.min(0.985, phase.range[0] + (index === 0 ? 0.035 : 0.012));
    const top = section.getBoundingClientRect().top + window.scrollY;
    const scrollable = section.offsetHeight - window.innerHeight;
    window.scrollTo({ top: top + scrollable * targetProgress, behavior: "smooth" });
  }, []);

  const skipExperience = useCallback(() => {
    const target = document.getElementById(sectionIds.gamme);
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, []);

  return (
    <>
      <StaticHero />

      <section
        ref={sectionRef}
        id={sectionIds.experience}
        aria-label="Expérience BMA Fighter 125 — découverte en sept chapitres"
        className="relative h-[380svh] bg-deep motion-reduce:hidden md:h-[500svh]"
      >
        {/* Contenu équivalent pour les lecteurs d'écran et sans défilement. */}
        <div className="sr-only">
          <p>{heroContentSr()}</p>
          {assemblyPhases.map((phase) => (
            <div key={phase.id}>
              <h2>
                Chapitre {phase.number} — {phase.label} : {phase.heading}
              </h2>
              {phase.supporting && <p>{phase.supporting}</p>}
            </div>
          ))}
        </div>

        <div className="sticky top-0 h-[100svh] overflow-hidden">
          {/* Ambiances */}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[radial-gradient(ellipse_65%_60%_at_70%_48%,rgba(225,6,0,0.10),transparent_62%)]"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[radial-gradient(ellipse_45%_45%_at_70%_50%,rgba(120,130,145,0.13),transparent_70%)]"
          />
          <div aria-hidden="true" className="grain absolute inset-0" />

          {/* Zone scène (droite sur desktop, bas sur mobile) */}
          <div aria-hidden="true" className={STAGE_AREA}>
            {/* Calque « blueprint » du chapitre 1 */}
            <div ref={blueprintRef} className="pointer-events-none absolute inset-0">
              <div className="blueprint-grid absolute inset-0" />
              <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
                <svg
                  viewBox="0 0 600 600"
                  className="stage-ring h-[min(82vw,46svh)] w-[min(82vw,46svh)] text-bone/25 md:h-[min(40vw,74svh)] md:w-[min(40vw,74svh)]"
                  fill="none"
                >
                  <circle cx="300" cy="300" r="296" stroke="currentColor" strokeWidth="1" strokeDasharray="3 10" />
                  <circle cx="300" cy="300" r="238" stroke="currentColor" strokeWidth="1" />
                  <circle cx="300" cy="300" r="170" stroke="currentColor" strokeWidth="1" strokeDasharray="2 14" />
                  <path d="M300 0v44M300 556v44M0 300h44M556 300h44" stroke="currentColor" strokeWidth="1.4" />
                  <path d="M86 86l24 24M514 86l-24 24M86 514l24-24M514 514l-24-24" stroke="#E10600" strokeWidth="1.6" />
                </svg>
              </div>
              <span className="mono absolute left-5 top-[calc(80px+1.25rem)] hidden text-bone/35 md:block">Fig. 01 — Fighter 125 / éclaté technique</span>
              <span className="mono absolute bottom-5 right-5 hidden text-bone/35 md:block">Vue 3/4 avant · 125 cc</span>
              <span className="absolute left-0 right-0 top-1/2 hidden h-px bg-bone/[0.07] md:block" />
              <span className="absolute bottom-0 left-1/2 top-0 hidden w-px bg-bone/[0.07] md:block" />
            </div>

            <div ref={parallaxRef} className="absolute inset-0 will-change-transform">
              {/* Calque 1 — vue trois-quarts (mécanique, freinage) */}
              <div ref={sideWrapRef} className={LAYER_WRAP}>
                <div
                  ref={sideBoxRef}
                  className="relative aspect-[956/985] h-[70%] will-change-transform sm:h-[74%] md:h-[78%]"
                >
                  <Image
                    src="/images/fighter-125/fighter-cutout-side.png"
                    alt=""
                    fill
                    priority
                    draggable={false}
                    sizes="(min-width: 768px) 44vw, 84vw"
                    className="select-none object-contain"
                  />
                </div>
              </div>

              {/* Calque 2 — trois-quarts rapproché (carrosserie, poste de conduite) */}
              <div ref={quarterWrapRef} className={`${LAYER_WRAP} opacity-0`}>
                <div
                  ref={quarterBoxRef}
                  className="relative aspect-[956/986] h-[70%] will-change-transform sm:h-[74%] md:h-[78%]"
                >
                  <Image
                    src="/images/fighter-125/fighter-cutout-quarter.png"
                    alt=""
                    fill
                    draggable={false}
                    sizes="(min-width: 768px) 44vw, 84vw"
                    className="select-none object-contain"
                  />
                </div>
              </div>

              {/* Calque 3 — face avant et signature lumineuse */}
              <div ref={frontWrapRef} className={`${LAYER_WRAP} opacity-0`}>
                <div
                  ref={frontBoxRef}
                  className="relative aspect-[952/1479] h-[86%] will-change-transform sm:h-[84%] md:h-[86%]"
                >
                  <Image
                    src="/images/fighter-125/fighter-cutout-front.png"
                    alt=""
                    fill
                    draggable={false}
                    sizes="(min-width: 768px) 30vw, 44vw"
                    className="select-none object-contain"
                  />
                  {/* Halos lumineux : s'allument avec la progression (getLightLevel) */}
                  <div ref={lightsRef} className="absolute inset-0 opacity-0" style={{ mixBlendMode: "screen" }}>
                    <span className="absolute left-1/2 top-[39%] h-[46%] w-[82%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(255,110,80,0.30),transparent_64%)] blur-2xl" />
                    <span className="absolute left-[49%] top-[35%] h-[11%] w-[19%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(255,255,255,0.98)_0%,rgba(255,238,214,0.8)_30%,rgba(255,96,72,0.4)_58%,transparent_76%)] blur-[2px]" />
                    <span className="absolute left-[42%] top-[33.2%] h-[4.5%] w-[15%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(236,246,255,0.95),rgba(150,200,255,0.4)_48%,transparent_72%)] blur-[3px]" />
                    <span className="absolute left-[58%] top-[33.2%] h-[4.5%] w-[15%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(236,246,255,0.95),rgba(150,200,255,0.4)_48%,transparent_72%)] blur-[3px]" />
                    <span className="absolute left-[26%] top-[47.6%] h-[7.5%] w-[12%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(255,255,255,0.98)_0%,rgba(255,236,214,0.78)_28%,rgba(255,96,72,0.34)_56%,transparent_74%)] blur-[2px]" />
                    <span className="absolute left-[71.5%] top-[47.6%] h-[7.5%] w-[12%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(255,255,255,0.98)_0%,rgba(255,236,214,0.78)_28%,rgba(255,96,72,0.34)_56%,transparent_74%)] blur-[2px]" />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Texte synchronisé */}
          <div className="shell pointer-events-none absolute inset-x-0 top-[calc(80px+1.7rem)] z-20 md:top-1/2 md:-translate-y-1/2">
            <div className="pointer-events-auto w-full max-w-[30rem] md:max-w-[min(36rem,42vw)]">
              <ExperienceCopy key={copyIndex} index={copyIndex} />
            </div>
          </div>

          <SkipExperienceButton onSkip={skipExperience} />
          <ChapterNav activeIndex={chapterIndex} onSelect={scrollToChapter} />
          <ScrollCue visible={copyIndex === HERO_COPY_INDEX} />
          {copyIndex !== HERO_COPY_INDEX && <ExperienceProgress activeIndex={chapterIndex} />}

          {/* Barre de progression */}
          <div aria-hidden="true" className="absolute inset-x-0 bottom-0 z-30 h-[2px] bg-white/10">
            <div ref={progressRef} className="h-full w-full origin-left scale-x-0 bg-race" />
          </div>
        </div>
      </section>
    </>
  );
}

function heroContentSr() {
  return "BMA Fighter 125 — Best Moto Advanced. Un design qui impose. Découvrez une nouvelle vision de la mobilité.";
}
