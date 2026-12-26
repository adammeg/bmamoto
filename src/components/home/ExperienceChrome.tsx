"use client";

import { ChevronsDown, ChevronDown } from "lucide-react";
import { clsx } from "clsx";
import { assemblyPhases } from "@/config/assembly";
import { heroContent } from "@/config/brand";

interface ChapterNavProps {
  activeIndex: number;
  onSelect: (index: number) => void;
  className?: string;
}

/** Navigation par chapitres : liste verticale sur desktop, points sur mobile. */
export function ChapterNav({ activeIndex, onSelect, className }: ChapterNavProps) {
  return (
    <div className={className}>
      {/* Desktop */}
      <nav
        aria-label="Chapitres de l’expérience"
        className="pointer-events-auto absolute right-7 top-1/2 hidden -translate-y-1/2 xl:block"
      >
        <ol className="flex flex-col gap-1">
          {assemblyPhases.map((phase, index) => {
            const active = index === activeIndex;
            return (
              <li key={phase.id}>
                <button
                  type="button"
                  onClick={() => onSelect(index)}
                  aria-current={active ? "step" : undefined}
                  className={clsx(
                    "group flex w-full items-center justify-end gap-3 py-1.5 text-right transition-colors",
                    active ? "text-bone" : "text-bone/40 hover:text-bone/80",
                  )}
                >
                  <span className="flex flex-col items-end leading-none">
                    <span className="mono text-[0.6rem] tracking-[0.2em]">
                      {String(phase.number).padStart(2, "0")}
                    </span>
                    <span className="mt-1 font-display text-[0.78rem] font-medium">
                      {phase.label}
                    </span>
                  </span>
                  <span
                    aria-hidden="true"
                    className={clsx(
                      "block h-[2px] bg-race transition-all duration-300",
                      active ? "w-8" : "w-3 group-hover:w-5",
                    )}
                  />
                </button>
              </li>
            );
          })}
        </ol>
      </nav>

      {/* Mobile / tablette */}
      <nav
        aria-label="Chapitres de l’expérience"
        className="pointer-events-auto absolute bottom-8 right-5 z-30 lg:bottom-10 lg:right-8"
      >
        <ol className="flex flex-col items-center gap-2.5 xl:hidden">
          {assemblyPhases.map((phase, index) => {
            const active = index === activeIndex;
            return (
              <li key={phase.id}>
                <button
                  type="button"
                  onClick={() => onSelect(index)}
                  aria-label={`Chapitre ${String(phase.number).padStart(2, "0")} — ${phase.label}`}
                  aria-current={active ? "step" : undefined}
                  className="flex h-6 w-6 items-center justify-center"
                >
                  <span
                    aria-hidden="true"
                    className={clsx(
                      "block rounded-full transition-all duration-300",
                      active ? "h-5 w-1.5 rounded-none bg-race" : "h-1.5 w-1.5 bg-bone/35",
                    )}
                  />
                </button>
              </li>
            );
          })}
        </ol>
      </nav>
    </div>
  );
}

export function SkipExperienceButton({ onSkip }: { onSkip: () => void }) {
  return (
    <button
      type="button"
      onClick={onSkip}
      className="pointer-events-auto absolute right-5 top-[5.6rem] z-30 inline-flex items-center gap-1.5 font-mono text-[0.62rem] font-medium uppercase tracking-[0.16em] text-bone/65 transition-colors hover:text-bone md:right-8 md:top-[6.4rem]"
    >
      {heroContent.skipExperience}
      <ChevronsDown size={14} aria-hidden="true" />
    </button>
  );
}

export function ScrollCue({ visible }: { visible: boolean }) {
  return (
    <div
      aria-hidden="true"
      className={clsx(
        "pointer-events-none absolute bottom-8 left-5 z-20 hidden items-end gap-3 transition-opacity duration-500 sm:flex md:bottom-10 md:left-[var(--shell-pad)]",
        visible ? "opacity-100" : "opacity-0",
      )}
    >
      <span className="relative block h-12 w-px overflow-hidden bg-bone/15">
        <span className="scroll-cue-line absolute inset-0 block bg-race" />
      </span>
      <span className="mono flex items-center gap-2 pb-0.5 text-bone/55">
        {heroContent.scrollIndicator}
        <ChevronDown size={13} aria-hidden="true" />
      </span>
    </div>
  );
}

export function ExperienceProgress({ activeIndex }: { activeIndex: number }) {
  return (
    <p className="mono pointer-events-none absolute bottom-8 left-5 z-20 hidden text-bone/40 md:bottom-10 md:left-[var(--shell-pad)]">
      {String(activeIndex + 1).padStart(2, "0")} / {String(assemblyPhases.length).padStart(2, "0")}
    </p>
  );
}
