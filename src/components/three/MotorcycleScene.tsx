"use client";

import { Suspense } from "react";
import { PerspectiveCamera } from "@react-three/drei";
import { cameraDefaults } from "@/config/camera";
import type { AssemblyStore } from "@/lib/assembly-engine";
import type { Model3DConfig } from "@/types/three";
import CameraController from "./CameraController";
import { ModelErrorBoundary } from "./ModelLoader";
import ModelLoader from "./ModelLoader";
import SceneLighting from "./SceneLighting";
import TechnicalAnnotations from "./TechnicalAnnotations";

interface MotorcycleSceneProps {
  store: AssemblyStore;
  mode: "development" | "official";
  config: Model3DConfig | null;
  /** Index du chapitre actif (0 à 6). */
  phaseIndex: number;
  onError: () => void;
}

/**
 * Contenu de la scène 3D : éclairage, caméra, modèle (officiel ou de
 * développement) et annotations techniques du chapitre actif.
 */
export default function MotorcycleScene({
  store,
  mode,
  config,
  phaseIndex,
  onError,
}: MotorcycleSceneProps) {
  return (
    <>
      <PerspectiveCamera
        makeDefault
        fov={cameraDefaults.fov}
        near={cameraDefaults.near}
        far={cameraDefaults.far}
        position={[3.6, 1.72, 3.4]}
      />
      <CameraController store={store} />
      <SceneLighting />

      <ModelErrorBoundary onError={onError}>
        <Suspense fallback={null}>
          <ModelLoader mode={mode} config={config} store={store} />
        </Suspense>
      </ModelErrorBoundary>

      <TechnicalAnnotations phaseNumber={phaseIndex + 1} enabled />
    </>
  );
}
