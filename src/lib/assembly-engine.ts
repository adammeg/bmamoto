import {
  assemblyComponents,
  assemblyPhases,
  type AssemblyComponent,
  type ComponentId,
} from "@/config/assembly";
import { cameraKeyframes, type CameraKeyframe } from "@/config/camera";

export const clamp01 = (value: number) => Math.min(1, Math.max(0, value));

export const smoothstep = (t: number) => {
  const x = clamp01(t);
  return x * x * (3 - 2 * x);
};

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Index du chapitre actif (0 à 6) pour une progression de scroll donnée. */
export function getPhaseIndex(progress: number): number {
  const p = clamp01(progress);
  for (let i = assemblyPhases.length - 1; i >= 0; i -= 1) {
    if (p >= assemblyPhases[i].range[0]) return i;
  }
  return 0;
}

/** Progression locale (0 à 1) à l'intérieur du chapitre actif. */
export function getPhaseProgress(progress: number, phaseIndex = getPhaseIndex(progress)): number {
  const [start, end] = assemblyPhases[phaseIndex].range;
  return clamp01((clamp01(progress) - start) / (end - start));
}

const phaseOrders: Partial<Record<ComponentId, { order: number; count: number }>> = (() => {
  const byPhase = new Map<number, AssemblyComponent[]>();
  for (const component of assemblyComponents) {
    const list = byPhase.get(component.phase) ?? [];
    list.push(component);
    byPhase.set(component.phase, list);
  }
  const result: Partial<Record<ComponentId, { order: number; count: number }>> = {};
  for (const [, list] of byPhase) {
    list.forEach((component, order) => {
      result[component.id] = { order, count: list.length };
    });
  }
  return result;
})();

/**
 * Facteur d'assemblage d'un composant : 0 = éclaté, 1 = assemblé.
 * Fonction pure de la progression : aucune accumulation d'état entre frames,
 * ce qui garantit la réversibilité et la stabilité au redimensionnement.
 */
export function getComponentAssembly(
  component: AssemblyComponent,
  progress: number,
): number {
  const p = clamp01(progress);
  const phase = assemblyPhases[component.phase - 1];
  if (!phase) return 1;
  if (p <= phase.range[0]) return 0;
  if (p >= phase.range[1]) return 1;

  const local = (p - phase.range[0]) / (phase.range[1] - phase.range[0]);
  const { order, count } = phaseOrders[component.id] ?? { order: 0, count: 1 };

  // Léger décalage entre composants d'une même phase pour un mouvement lisible.
  const stagger = count > 1 ? 0.42 : 0;
  const delay = count > 1 ? (order / (count - 1)) * stagger : 0;
  const duration = 1 - stagger;
  return smoothstep(clamp01((local - delay) / duration));
}

/** Niveau d'allumage des éléments lumineux (0 à 1). */
export function getLightLevel(progress: number): number {
  const p = clamp01(progress);
  const start = 0.808;
  const full = 0.878;
  return smoothstep(clamp01((p - start) / (full - start)));
}

/** Niveau d'allumage de l'écran de tableau de bord (0 à 1). */
export function getScreenLevel(progress: number): number {
  const p = clamp01(progress);
  const start = 0.68;
  const full = 0.78;
  return smoothstep(clamp01((p - start) / (full - start)));
}

export interface CameraState {
  position: [number, number, number];
  target: [number, number, number];
  fov: number;
}

function lerpVec(a: readonly number[], b: readonly number[], t: number): [number, number, number] {
  return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
}

/** Interpole les keyframes caméra (fonction pure). */
export function getCameraState(progress: number): CameraState {
  const p = clamp01(progress);
  const frames: CameraKeyframe[] = cameraKeyframes;
  if (p <= frames[0].t) {
    return { position: [...frames[0].position], target: [...frames[0].target], fov: frames[0].fov };
  }
  for (let i = 0; i < frames.length - 1; i += 1) {
    const a = frames[i];
    const b = frames[i + 1];
    if (p <= b.t) {
      const t = smoothstep((p - a.t) / (b.t - a.t));
      return {
        position: lerpVec(a.position, b.position, t),
        target: lerpVec(a.target, b.target, t),
        fov: lerp(a.fov, b.fov, t),
      };
    }
  }
  const last = frames[frames.length - 1];
  return { position: [...last.position], target: [...last.target], fov: last.fov };
}

/**
 * Petit store mutable partagé entre le contrôleur de scroll (DOM) et la scène
 * Three.js. Il évite tout re-render React à chaque frame de scroll.
 */
export interface AssemblyStore {
  progress: number;
  setProgress: (progress: number) => void;
}

export function createAssemblyStore(initial = 0): AssemblyStore {
  return {
    progress: initial,
    setProgress(progress: number) {
      this.progress = clamp01(progress);
    },
  };
}
