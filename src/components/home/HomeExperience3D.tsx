"use client";

import dynamic from "next/dynamic";
import { useState, useSyncExternalStore } from "react";
import WebGLFallback from "@/components/three/WebGLFallback";
import type { Model3DConfig } from "@/types/three";

/**
 * Enveloppe client de l'expérience 3D. Le module Three.js n'est chargé que
 * dans ce mode (`ssr: false`), jamais dans le bundle initial du mode photo.
 */
const ThreeExperience = dynamic(() => import("@/components/three/ThreeExperience"), {
  ssr: false,
  loading: () => <LoadingStage />,
});

function LoadingStage() {
  return (
    <section
      aria-label="Chargement de l’expérience BMA Fighter 125"
      className="relative flex min-h-[100svh] items-center justify-center overflow-hidden bg-deep"
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(ellipse_65%_60%_at_70%_48%,rgba(225,6,0,0.10),transparent_62%)]"
      />
      <div className="relative text-center">
        <p className="kicker justify-center text-bone/70">Best Moto Advanced</p>
        <h1 className="headline mt-5 text-[clamp(2.4rem,8vw,4.6rem)] text-bone">
          Un design
          <br />
          qui impose.
        </h1>
        <p className="mono mt-6 text-bone/45" role="status">
          Chargement de l’expérience 3D…
        </p>
      </div>
    </section>
  );
}

type Status = "checking" | "ready" | "fallback";

let cachedWebGL2: boolean | undefined;

function detectWebGL2(): boolean {
  if (cachedWebGL2 !== undefined) return cachedWebGL2;
  try {
    const canvas = document.createElement("canvas");
    cachedWebGL2 = Boolean(canvas.getContext("webgl2"));
  } catch {
    cachedWebGL2 = false;
  }
  return cachedWebGL2;
}

function subscribeReducedMotion(onChange: () => void): () => void {
  const query = window.matchMedia("(prefers-reduced-motion: reduce)");
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

function getClientStatus(): Status {
  if (typeof document === "undefined") return "checking";
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  return detectWebGL2() && !reducedMotion ? "ready" : "fallback";
}

function getServerStatus(): Status {
  return "checking";
}

interface HomeExperience3DProps {
  mode: "development" | "official";
  model3D: Model3DConfig | null;
}

export default function HomeExperience3D({ mode, model3D }: HomeExperience3DProps) {
  const detected = useSyncExternalStore(subscribeReducedMotion, getClientStatus, getServerStatus);
  const [failed, setFailed] = useState(false);

  if (failed || detected === "fallback") {
    return <WebGLFallback />;
  }
  if (detected === "checking") {
    return <LoadingStage />;
  }
  return (
    <ThreeExperience mode={mode} model3D={model3D} onFallback={() => setFailed(true)} />
  );
}
