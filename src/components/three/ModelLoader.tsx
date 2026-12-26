"use client";

import { Component, type ReactNode } from "react";
import type { AssemblyStore } from "@/lib/assembly-engine";
import type { Model3DConfig } from "@/types/three";
import DevelopmentFighterModel from "./DevelopmentFighterModel";
import MotorcycleModel from "./MotorcycleModel";

interface ModelLoaderProps {
  mode: "development" | "official";
  config: Model3DConfig | null;
  store: AssemblyStore;
}

/**
 * Sélectionne le modèle affiché :
 *  - mode `official` avec un GLB déclaré `official` → GLB officiel ;
 *  - sinon → modèle procédural de développement (clairement étiqueté).
 *
 * `MotorcycleModel` utilise `useGLTF` (suspense) : le chargement est enveloppé
 * dans un `<Suspense>` par `MotorcycleScene`.
 */
export default function ModelLoader({ mode, config, store }: ModelLoaderProps) {
  if (mode === "official" && config && config.status === "official" && config.url) {
    return (
      <MotorcycleModel
        url={config.url}
        mobileUrl={config.mobileUrl}
        components={config.components as Model3DConfig["components"]}
        scale={config.scale ?? 1}
        offset={config.offset ?? [0, 0, 0]}
        store={store}
      />
    );
  }
  return <DevelopmentFighterModel store={store} />;
}

interface ModelErrorBoundaryProps {
  children: ReactNode;
  onError: () => void;
}

interface ModelErrorBoundaryState {
  hasError: boolean;
}

/** Capture une erreur de chargement du GLB (404, fichier invalide…) et bascule sur le repli. */
export class ModelErrorBoundary extends Component<ModelErrorBoundaryProps, ModelErrorBoundaryState> {
  state: ModelErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ModelErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error) {
    console.error("[experience3d] Chargement du modèle 3D impossible :", error.message);
    this.props.onError();
  }

  render() {
    if (this.state.hasError) return null;
    return this.props.children;
  }
}
