import { clamp01, getLightLevel, smoothstep } from "@/lib/assembly-engine";

export type StageLayerKey = "side" | "quarter" | "front";

export interface StageFrame {
  opacity: number;
  /** Échelle appliquée au cadre de la photo. */
  scale: number;
  /** Translation horizontale en pourcentage de la largeur du cadre. */
  x: number;
  /** Translation verticale en pourcentage de la hauteur du cadre. */
  y: number;
  /** Rotation en degrés. */
  rotate: number;
}

interface Keyframe extends StageFrame {
  t: number;
}

/**
 * Chorégraphie de la caméra « photo » : chaque calque est une photographie
 * réelle de la BMA Fighter 125, cadrée et déplacée pour suivre les chapitres.
 *
 * Le repère de transformation est le centre du cadre de l'image :
 *   x = (0.5 - u) * scale * 100   et   y = (0.5 - v) * scale * 100
 * où (u, v) est le point de l'image (fractions 0–1 depuis le coin haut-gauche)
 * que l'on souhaite amener au centre de la scène.
 */
const layerKeyframes: Record<StageLayerKey, Keyframe[]> = {
  // Vue trois-quarts avant (le scooter regarde vers la gauche).
  side: [
    { t: 0, opacity: 1, scale: 1, x: 0, y: 0, rotate: 0 },
    { t: 0.15, opacity: 1, scale: 1.04, x: 0, y: 0, rotate: 0 },
    // Phase 2 — mécanique (moteur, transmission, échappement).
    { t: 0.21, opacity: 1, scale: 1.42, x: -10.5, y: -27, rotate: 0 },
    { t: 0.3, opacity: 1, scale: 1.56, x: -12, y: -29.5, rotate: 0 },
    // Phase 3 — roue avant, freinage, suspension.
    { t: 0.37, opacity: 1, scale: 1.84, x: 55.2, y: -30, rotate: 0 },
    { t: 0.45, opacity: 1, scale: 1.96, x: 58.8, y: -30.4, rotate: 0 },
    { t: 0.49, opacity: 0, scale: 2, x: 60, y: -31, rotate: 0 },
    { t: 1, opacity: 0, scale: 2, x: 60, y: -31, rotate: 0 },
  ],
  // Vue trois-quarts rapprochée — carrosserie puis poste de conduite.
  quarter: [
    { t: 0, opacity: 0, scale: 1, x: 0, y: 0, rotate: 0 },
    { t: 0.44, opacity: 0, scale: 1, x: 0, y: 0, rotate: 0 },
    // Phase 4 — carrosserie, panneaux latéraux, garde-boue.
    { t: 0.5, opacity: 1, scale: 1.1, x: 3.5, y: 1, rotate: 0 },
    { t: 0.65, opacity: 1, scale: 1.24, x: 6.5, y: 2, rotate: 0 },
    // Phase 5 — selle, guidon, pare-brise, porte-bagages (poste de conduite).
    { t: 0.7, opacity: 1, scale: 1.58, x: 12.6, y: 36.3, rotate: 0 },
    { t: 0.8, opacity: 1, scale: 1.7, x: 13.6, y: 39.1, rotate: 0 },
    { t: 0.835, opacity: 0, scale: 1.74, x: 14, y: 40, rotate: 0 },
    { t: 0.875, opacity: 0, scale: 1.04, x: 0, y: 0, rotate: 0 },
    { t: 0.92, opacity: 0, scale: 1.03, x: 0, y: 0, rotate: 0 },
    // Phase 7 — révélation finale.
    { t: 0.955, opacity: 1, scale: 1.02, x: 0, y: 0, rotate: 0 },
    { t: 1, opacity: 1, scale: 1.06, x: 0, y: 0, rotate: 0 },
  ],
  // Vue frontale — signature lumineuse en X, phare central, feux auxiliaires.
  front: [
    { t: 0, opacity: 0, scale: 1.05, x: 0, y: 0, rotate: 0 },
    { t: 0.8, opacity: 0, scale: 1.04, x: 0, y: 0, rotate: 0 },
    { t: 0.845, opacity: 1, scale: 1, x: 0, y: 0, rotate: 0 },
    { t: 0.9, opacity: 1, scale: 1.05, x: 0, y: -1, rotate: 0 },
    { t: 0.925, opacity: 0, scale: 1.08, x: 0, y: -1.5, rotate: 0 },
    { t: 1, opacity: 0, scale: 1.08, x: 0, y: -1.5, rotate: 0 },
  ],
};

function sampleKeyframes(frames: Keyframe[], progress: number): StageFrame {
  if (progress <= frames[0].t) {
    const { opacity, scale, x, y, rotate } = frames[0];
    return { opacity, scale, x, y, rotate };
  }
  for (let i = 0; i < frames.length - 1; i += 1) {
    const a = frames[i];
    const b = frames[i + 1];
    if (progress <= b.t) {
      const t = smoothstep((progress - a.t) / (b.t - a.t));
      return {
        opacity: a.opacity + (b.opacity - a.opacity) * t,
        scale: a.scale + (b.scale - a.scale) * t,
        x: a.x + (b.x - a.x) * t,
        y: a.y + (b.y - a.y) * t,
        rotate: a.rotate + (b.rotate - a.rotate) * t,
      };
    }
  }
  const last = frames[frames.length - 1];
  return { opacity: last.opacity, scale: last.scale, x: last.x, y: last.y, rotate: last.rotate };
}

export interface StageState {
  layers: Record<StageLayerKey, StageFrame>;
  lights: number;
  blueprint: number;
}

export function getStageState(progress: number): StageState {
  const p = clamp01(progress);
  const blueprint = 1 - smoothstep(clamp01((p - 0.15) / 0.06));
  return {
    layers: {
      side: sampleKeyframes(layerKeyframes.side, p),
      quarter: sampleKeyframes(layerKeyframes.quarter, p),
      front: sampleKeyframes(layerKeyframes.front, p),
    },
    lights: getLightLevel(p),
    blueprint,
  };
}
