"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, X, ZoomIn } from "lucide-react";
import { clsx } from "clsx";
import type { MotorcycleImage } from "@/types/motorcycle";

interface ProductGalleryProps {
  images: MotorcycleImage[];
  modelName: string;
  theme: "carbon" | "paper";
}

function isCutout(src: string): boolean {
  return /\.png($|\?)/i.test(src);
}

export default function ProductGallery({ images, modelName, theme }: ProductGalleryProps) {
  const paper = theme === "paper";
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);

  const close = useCallback(() => setOpenIndex(null), []);
  const showPrev = useCallback(() => {
    setOpenIndex((current) =>
      current === null ? current : (current - 1 + images.length) % images.length,
    );
  }, [images.length]);
  const showNext = useCallback(() => {
    setOpenIndex((current) => (current === null ? current : (current + 1) % images.length));
  }, [images.length]);

  useEffect(() => {
    if (openIndex === null) return;
    const previousOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    triggerRef.current = document.activeElement as HTMLButtonElement | null;
    const focusTimer = window.setTimeout(() => closeRef.current?.focus(), 30);

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        close();
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        showPrev();
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        showNext();
      } else if (event.key === "Tab") {
        const dialog = dialogRef.current;
        if (!dialog) return;
        const focusables = Array.from(
          dialog.querySelectorAll<HTMLElement>('button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])'),
        ).filter((element) => element.getClientRects().length > 0);
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        const active = document.activeElement;
        if (event.shiftKey && (active === first || !dialog.contains(active))) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && (active === last || !dialog.contains(active))) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener("keydown", onKeyDown);
      document.documentElement.style.overflow = previousOverflow;
      const trigger = triggerRef.current;
      if (trigger && document.contains(trigger)) trigger.focus({ preventScroll: true });
    };
  }, [openIndex, close, showPrev, showNext]);

  if (images.length === 0) return null;

  const active = openIndex !== null ? images[openIndex] : null;

  const tileClass = (index: number) => {
    if (images.length === 1) return "sm:col-span-2 lg:col-span-4 aspect-[4/3]";
    if (index === 0) return "sm:col-span-2 lg:col-span-2 lg:row-span-2 aspect-[4/3] lg:aspect-auto lg:min-h-[26rem]";
    return "aspect-[4/3]";
  };

  return (
    <>
      <div
        className={clsx(
          "grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4",
          images.length > 1 && "lg:auto-rows-[minmax(12.5rem,auto)]",
        )}
      >
        {images.map((image, index) => {
          const cutout = isCutout(image.src);
          return (
            <button
              key={`${image.src}-${index}`}
              type="button"
              onClick={() => setOpenIndex(index)}
              aria-label={`Agrandir l’image ${index + 1} sur ${images.length} : ${image.alt}`}
              className={clsx(
                "group relative block w-full overflow-hidden border text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-race",
                tileClass(index),
                paper
                  ? cutout
                    ? "border-ink/10 bg-[radial-gradient(ellipse_72%_70%_at_50%_46%,#f8f6f0_0%,#e3dfd5_100%)] focus-visible:outline-ink"
                    : "border-ink/10 bg-ink/5 focus-visible:outline-ink"
                  : cutout
                    ? "border-white/10 bg-[radial-gradient(ellipse_68%_68%_at_50%_46%,#24282e_0%,#0b0c0e_100%)]"
                    : "border-white/10 bg-carbon",
              )}
            >
              <Image
                src={image.src}
                alt={image.alt}
                fill
                sizes={
                  index === 0
                    ? "(min-width: 1024px) 50vw, (min-width: 640px) 92vw, 92vw"
                    : "(min-width: 1024px) 25vw, (min-width: 640px) 46vw, 92vw"
                }
                className={clsx(
                  "transition-transform duration-700 ease-out group-hover:scale-[1.03]",
                  cutout ? "object-contain p-5 md:p-7" : "object-cover",
                )}
              />
              <span
                aria-hidden="true"
                className={clsx(
                  "pointer-events-none absolute bottom-3 right-3 inline-flex h-9 w-9 items-center justify-center rounded-full border backdrop-blur-sm transition-colors",
                  paper
                    ? "border-ink/15 bg-paper/80 text-ink/70 group-hover:border-ink group-hover:bg-ink group-hover:text-paper"
                    : "border-white/15 bg-deep/70 text-bone/75 group-hover:border-race group-hover:bg-race group-hover:text-white",
                )}
              >
                <ZoomIn size={15} />
              </span>
            </button>
          );
        })}
      </div>

      {active && openIndex !== null && (
        <div
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-label={`Galerie ${modelName} — image ${openIndex + 1} sur ${images.length}`}
          className="fixed inset-0 z-[90] flex flex-col bg-deep/96 text-bone backdrop-blur-md"
          onClick={(event) => {
            if (event.target === event.currentTarget) close();
          }}
        >
          <div className="flex h-16 shrink-0 items-center justify-between gap-4 border-b border-white/10 px-4 md:h-20 md:px-8">
            <p className="mono text-bone/60">
              {modelName}
              <span className="mx-2 text-bone/25">/</span>
              <span className="text-bone">
                {String(openIndex + 1).padStart(2, "0")} — {String(images.length).padStart(2, "0")}
              </span>
            </p>
            <button
              ref={closeRef}
              type="button"
              onClick={close}
              aria-label="Fermer la galerie"
              className="inline-flex h-11 w-11 items-center justify-center border border-white/15 text-bone transition-colors hover:border-race hover:text-race"
            >
              <X size={20} aria-hidden="true" />
            </button>
          </div>

          <div
            className="relative flex flex-1 items-center justify-center overflow-hidden px-3 py-4 md:px-20"
            onClick={(event) => {
              if (event.target === event.currentTarget) close();
            }}
          >
            <div
              key={`${active.src}-${openIndex}`}
              className="lightbox-panel relative h-full w-full max-w-6xl"
            >
              <Image
                src={active.src}
                alt={active.alt}
                fill
                sizes="92vw"
                priority
                className="object-contain"
              />
            </div>

            {images.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={showPrev}
                  aria-label="Image précédente"
                  className="absolute left-3 top-1/2 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center border border-white/15 bg-deep/70 text-bone backdrop-blur-sm transition-colors hover:border-race hover:text-race md:left-6"
                >
                  <ChevronLeft size={20} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={showNext}
                  aria-label="Image suivante"
                  className="absolute right-3 top-1/2 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center border border-white/15 bg-deep/70 text-bone backdrop-blur-sm transition-colors hover:border-race hover:text-race md:right-6"
                >
                  <ChevronRight size={20} aria-hidden="true" />
                </button>
              </>
            )}
          </div>

          <div className="flex min-h-16 shrink-0 items-center justify-center border-t border-white/10 px-5 py-4 text-center">
            <p className="max-w-3xl text-sm text-bone/65">{active.alt}</p>
          </div>
        </div>
      )}
    </>
  );
}
