"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Canvas } from "@react-three/fiber";
import type { RootState } from "@react-three/fiber";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { assemblyPhases } from "@/config/assembly";
import { cameraDefaults } from "@/config/camera";
import { development3DNotice } from "@/config/experience";
import { sectionIds } from "@/config/site";
import { createAssemblyStore, getPhaseIndex } from "@/lib/assembly-engine";
import type { Model3DConfig } from "@/types/three";
import ExperienceCopy, { HERO_COPY_INDEX } from "@/components/home/ExperienceCopy";
import {
  ChapterNav,
  ExperienceProgress,
  ScrollCue,
  SkipExperienceButton,
} from "@/components/home/ExperienceChrome";
import MotorcycleScene from "./MotorcycleScene";
import { ExperienceErrorBoundary } from "./WebGLFallback";

/** En dessous de ce seuil de progression, l'accroche d'ouverture reste affichée. */
const COPY_SWITCH = 0.03;

const STAGE_AREA =
  "absolute inset-x-0 bottom-0 top-[43%] md:inset-y-0 md:left-auto md:right-0 md:top-0 md:w-[60%]";

interface ThreeExperienceProps {
  mode: "development" | "official";
  model3D: Model3DConfig | null;
  onFallback: () => void;
}

/**
 * Expérience 3D de la BMA Fighter 125 (modes `development` et `official`).
 *
 * La structure est identique à l'expérience photo : une section de 380svh
 * (mobile) / 500svh (desktop) contenant une scène collante de 100svh. Un
 * unique ScrollTrigger scrubé alimente le store partagé (`store.progress`) ;
 * la scène Three.js lit cette valeur à chaque frame sans re-render React.
 * Seul le chapitre actif met à jour React (texte, navigation, annotations).
 */
export default function ThreeExperience({ mode, model3D, onFallback }: ThreeExperienceProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const progressRef = useRef<HTMLDivElement | null>(null);

  const store = useMemo(() => createAssemblyStore(0), []);
  const [copyIndex, setCopyIndex] = useState<number>(HERO_COPY_INDEX);
  const [chapterIndex, setChapterIndex] = useState(0);
  const [inView, setInView] = useState(true);
  const copyIndexRef = useRef<number>(HERO_COPY_INDEX);
  const chapterIndexRef = useRef(0);

  const applyProgress = useCallback(
    (raw: number) => {
      const progress = Math.min(1, Math.max(0, raw));
      store.setProgress(progress);

      if (progressRef.current) {
        progressRef.current.style.transform = `scaleX(${progress.toFixed(4)})`;
      }

      const nextChapter = getPhaseIndex(progress);
      if (nextChapter !== chapterIndexRef.current) {
        chapterIndexRef.current = nextChapter;
        setChapterIndex(nextChapter);
      }

      const nextCopy = progress < COPY_SWITCH ? HERO_COPY_INDEX : nextChapter;
      if (nextCopy !== copyIndexRef.current) {
        copyIndexRef.current = nextCopy;
        setCopyIndex(nextCopy);
      }
    },
    [store],
  );

  // Pilote le scrub du scroll.
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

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

    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener("load", refresh);
    const fontReady = document.fonts?.ready;
    fontReady?.then(refresh).catch(() => undefined);

    return () => {
      window.removeEventListener("load", refresh);
      ctx.revert();
    };
  }, [applyProgress]);

  // Met la scène en pause quand elle n'est plus visible (économie GPU).
  useEffect(() => {
    const section = sectionRef.current;
    if (!section || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) setInView(entry.isIntersecting);
      },
      { rootMargin: "20% 0px" },
    );
    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  // Perte de contexte WebGL → repli sur l'expérience photo.
  const handleCreated = useCallback(
    (state: RootState) => {
      const canvas = state.gl.domElement;
      const onContextLost = (event: Event) => {
        event.preventDefault();
        console.warn("[experience3d] Contexte WebGL perdu — repli sur l’expérience photo.");
        onFallback();
      };
      canvas.addEventListener("webglcontextlost", onContextLost);
    },
    [onFallback],
  );

  const handleSceneError = useCallback(() => onFallback(), [onFallback]);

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
    <section
      ref={sectionRef}
      id={sectionIds.experience}
      aria-label="Expérience BMA Fighter 125 — découverte en sept chapitres"
      className="relative h-[380svh] bg-deep md:h-[500svh]"
    >
      {/* Contenu équivalent pour les lecteurs d'écran et sans défilement. */}
      <div className="sr-only">
        <p>
          BMA Fighter 125 — Best Moto Advanced. Un design qui impose. Découvrez une nouvelle
          vision de la mobilité.
        </p>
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
        <div aria-hidden="true" className="absolute inset-0 opacity-50">
          <div className="blueprint-grid absolute inset-0" />
        </div>
        <div aria-hidden="true" className="grain absolute inset-0" />

        {/* Scène 3D */}
        <div className={STAGE_AREA} style={{ touchAction: "pan-y" }}>
          <ExperienceErrorBoundary onError={handleSceneError}>
            <Canvas
              shadows="percentage"
              dpr={[1, 1.75]}
              frameloop={inView ? "always" : "never"}
              gl={{
                antialias: true,
                alpha: true,
                powerPreference: "high-performance",
              }}
              camera={{
                fov: cameraDefaults.fov,
                near: cameraDefaults.near,
                far: cameraDefaults.far,
                position: [3.6, 1.72, 3.4],
              }}
              onCreated={handleCreated}
              style={{ width: "100%", height: "100%" }}
            >
              <MotorcycleScene
                store={store}
                mode={mode}
                config={model3D}
                phaseIndex={chapterIndex}
                onError={handleSceneError}
              />
            </Canvas>
          </ExperienceErrorBoundary>

          {/* Mentions 3D */}
          {mode === "development" && (
            <p className="mono pointer-events-none absolute bottom-8 right-5 z-20 hidden max-w-[16rem] border border-white/15 bg-deep/70 px-3 py-2 text-right text-[0.55rem] text-bone/70 backdrop-blur-sm md:block xl:right-7">
              {development3DNotice}
            </p>
          )}
        </div>

        {/* Texte synchronisé */}
        <div className="shell pointer-events-none absolute inset-x-0 top-[calc(80px+1.7rem)] z-20 md:top-1/2 md:-translate-y-1/2">
          <div className="pointer-events-auto w-full max-w-[30rem] md:max-w-[min(36rem,42vw)]">
            {mode === "development" && (
              <p className="mono mb-4 inline-flex max-w-full items-center gap-2 border border-race/45 bg-race/[0.08] px-3 py-2 text-[0.55rem] leading-snug text-bone/75 backdrop-blur-sm">
                <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-race" aria-hidden="true" />
                {development3DNotice}
              </p>
            )}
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
  );
}
