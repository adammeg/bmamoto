"use client";

import { Component, type ReactNode } from "react";
import PhotoAssemblyExperience from "@/components/home/PhotoAssemblyExperience";

/**
 * Repli de l'expérience 3D : affiche l'expérience photo réelle (mêmes
 * photographies, même chorégraphie au défilement) lorsqu'un navigateur ne
 * prend pas en charge WebGL2, que le contexte WebGL est perdu ou que le
 * modèle 3D ne peut pas être chargé.
 */
export default function WebGLFallback() {
  return <PhotoAssemblyExperience />;
}

interface ExperienceErrorBoundaryProps {
  children: ReactNode;
  onError: () => void;
}

interface ExperienceErrorBoundaryState {
  hasError: boolean;
}

/** Capture toute erreur de rendu/chargement de la scène 3D et bascule sur le repli photo. */
export class ExperienceErrorBoundary extends Component<
  ExperienceErrorBoundaryProps,
  ExperienceErrorBoundaryState
> {
  state: ExperienceErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ExperienceErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error) {
    console.error(
      "[experience3d] Erreur de la scène 3D — repli sur l’expérience photo :",
      error.message,
    );
    this.props.onError();
  }

  render() {
    if (this.state.hasError) return null;
    return this.props.children;
  }
}
