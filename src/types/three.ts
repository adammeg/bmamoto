import type { ComponentId, Vec3 } from "@/config/assembly";

export type ModelStatus = "official" | "development";

export interface Model3DConfig {
  /** URL du fichier GLB (placé dans public/models/...). */
  url: string;
  /** Version allégée optionnelle pour les appareils mobiles. */
  mobileUrl?: string;
  /** `official` uniquement lorsque le modèle est validé par BMA Motos. */
  status: ModelStatus;
  /**
   * Identifiants de composants réellement présents et animés dans le fichier.
   * Les composants absents restent solidaires du nœud parent.
   */
  components?: ComponentId[];
  /** Échelle appliquée au modèle importé (1 par défaut). */
  scale?: number;
  /** Décalage global du modèle pour poser les roues au sol. */
  offset?: Vec3;
}

export interface OfficialModelNode {
  componentId: ComponentId;
  node: import("three").Object3D;
  basePosition: import("three").Vector3;
  baseQuaternion: import("three").Quaternion;
  explodedQuaternion: import("three").Quaternion;
}
