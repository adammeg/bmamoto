import type { Vec3 } from "@/config/assembly";

export interface CameraKeyframe {
  /** Progression du scroll (0 à 1). */
  t: number;
  /** Position de la caméra (repère Three.js, le véhicule regarde vers +X). */
  position: Vec3;
  /** Point visé. */
  target: Vec3;
  fov: number;
}

/**
 * Mouvement cinématographique de la caméra 3D.
 * Les valeurs sont interpolées par `getCameraState` sans accumulation.
 */
export const cameraKeyframes: CameraKeyframe[] = [
  { t: 0.0, position: [3.6, 1.72, 3.4], target: [0.05, 0.7, 0], fov: 33 },
  { t: 0.15, position: [4.0, 1.86, 2.7], target: [0.05, 0.7, 0], fov: 33 },
  { t: 0.22, position: [2.75, 1.12, 2.75], target: [0.1, 0.56, 0], fov: 31 },
  { t: 0.3, position: [2.35, 1.0, 2.55], target: [0.08, 0.55, 0], fov: 31 },
  { t: 0.37, position: [2.9, 0.8, 1.95], target: [0.72, 0.42, 0], fov: 29 },
  { t: 0.45, position: [2.65, 0.86, 2.15], target: [0.66, 0.44, 0], fov: 29 },
  { t: 0.54, position: [2.5, 1.26, 3.15], target: [0.16, 0.7, 0], fov: 31 },
  { t: 0.65, position: [3.1, 1.42, 3.3], target: [0.02, 0.72, 0], fov: 32 },
  { t: 0.72, position: [2.65, 1.44, 2.85], target: [0.12, 0.86, 0], fov: 30 },
  { t: 0.8, position: [2.4, 1.32, 2.75], target: [0.3, 0.9, 0], fov: 30 },
  { t: 0.86, position: [3.2, 1.0, 2.4], target: [0.66, 0.76, 0], fov: 29 },
  { t: 0.9, position: [2.95, 0.98, 2.65], target: [0.56, 0.74, 0], fov: 29 },
  { t: 1.0, position: [3.15, 1.4, 3.5], target: [0.06, 0.69, 0], fov: 32 },
];

export const cameraDefaults = {
  fov: 33,
  near: 0.05,
  far: 60,
} as const;
