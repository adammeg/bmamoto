export type ComponentId =
  | "chassis"
  | "engine"
  | "transmission"
  | "exhaust"
  | "frontWheel"
  | "rearWheel"
  | "frontSuspension"
  | "rearSuspension"
  | "frontBraking"
  | "rearBraking"
  | "frontMudguard"
  | "rearMudguard"
  | "handlebar"
  | "dashboard"
  | "windscreen"
  | "leftBodyPanel"
  | "rightBodyPanel"
  | "frontBodywork"
  | "floorboard"
  | "seat"
  | "rearLuggageRack"
  | "centralHeadlight"
  | "xLedLighting"
  | "auxiliaryLights"
  | "rearLighting";

export type Vec3 = [number, number, number];

export interface AssemblyComponent {
  id: ComponentId;
  /** Libellé technique affiché dans l'interface et les annotations. */
  label: string;
  /** Phase d'assemblage (2 à 6). La phase 1 présente la vue éclatée. */
  phase: 2 | 3 | 4 | 5 | 6;
  /**
   * Décalage appliqué au composant en configuration éclatée, par rapport à
   * sa position assemblée d'origine (unité : mètre, repère Three.js).
   */
  explodedOffset: Vec3;
  /** Rotation additionnelle en configuration éclatée (radians, Euler XYZ). */
  explodedRotation?: Vec3;
  /** Point d'ancrage de l'annotation (repère du modèle assemblé). */
  anchor: Vec3;
  /** Affiche une annotation en mode 3D lorsqu'elle est pertinente. */
  annotate?: boolean;
}

/**
 * Configuration centrale de l'assemblage.
 * Le modèle (officiel ou de développement) conserve ses transformées
 * assemblées d'origine ; seuls les décalages éclatés sont définis ici.
 */
export const assemblyComponents: AssemblyComponent[] = [
  {
    id: "chassis",
    label: "Châssis",
    phase: 2,
    explodedOffset: [-0.05, 0.3, 0],
    anchor: [0.05, 0.72, 0.05],
    annotate: true,
  },
  {
    id: "engine",
    label: "Moteur",
    phase: 2,
    explodedOffset: [-0.15, 0.42, 0],
    anchor: [-0.06, 0.46, 0.12],
    annotate: true,
  },
  {
    id: "transmission",
    label: "Transmission",
    phase: 2,
    explodedOffset: [-0.5, 0.18, 0.32],
    anchor: [-0.5, 0.38, 0.16],
    annotate: true,
  },
  {
    id: "exhaust",
    label: "Échappement",
    phase: 2,
    explodedOffset: [-0.55, -0.08, 0.4],
    anchor: [-0.62, 0.3, 0.24],
  },
  {
    id: "frontWheel",
    label: "Roue avant",
    phase: 3,
    explodedOffset: [0.6, 0.05, 0.42],
    explodedRotation: [0, 0, 0.25],
    anchor: [0.74, 0.3, 0.1],
  },
  {
    id: "rearWheel",
    label: "Roue arrière",
    phase: 3,
    explodedOffset: [-0.6, 0.02, 0.42],
    explodedRotation: [0, 0, -0.25],
    anchor: [-0.68, 0.3, 0.1],
  },
  {
    id: "frontSuspension",
    label: "Suspension avant",
    phase: 3,
    explodedOffset: [0.45, 0.38, 0.18],
    anchor: [0.7, 0.58, 0.1],
  },
  {
    id: "rearSuspension",
    label: "Suspension arrière",
    phase: 3,
    explodedOffset: [-0.4, 0.42, -0.25],
    anchor: [-0.62, 0.52, -0.1],
  },
  {
    id: "frontBraking",
    label: "Freinage avant",
    phase: 3,
    explodedOffset: [0.38, 0.05, 0.66],
    anchor: [0.74, 0.31, 0.22],
    annotate: true,
  },
  {
    id: "rearBraking",
    label: "Freinage arrière",
    phase: 3,
    explodedOffset: [-0.42, 0.08, 0.6],
    anchor: [-0.68, 0.31, 0.2],
  },
  {
    id: "frontMudguard",
    label: "Garde-boue avant",
    phase: 4,
    explodedOffset: [0.55, 0.55, 0.2],
    anchor: [0.78, 0.52, 0],
  },
  {
    id: "rearMudguard",
    label: "Garde-boue arrière",
    phase: 4,
    explodedOffset: [-0.6, 0.42, -0.15],
    anchor: [-0.92, 0.38, 0],
  },
  {
    id: "leftBodyPanel",
    label: "Panneau latéral gauche",
    phase: 4,
    explodedOffset: [0.08, 0.28, -0.68],
    anchor: [-0.3, 0.62, -0.16],
  },
  {
    id: "rightBodyPanel",
    label: "Panneau latéral droit",
    phase: 4,
    explodedOffset: [0.08, 0.28, 0.68],
    anchor: [-0.3, 0.62, 0.16],
    annotate: true,
  },
  {
    id: "frontBodywork",
    label: "Carrosserie avant",
    phase: 4,
    explodedOffset: [0.72, 0.45, 0],
    anchor: [0.58, 0.82, 0.12],
    annotate: true,
  },
  {
    id: "floorboard",
    label: "Plancher",
    phase: 4,
    explodedOffset: [0.1, -0.28, 0],
    anchor: [0.12, 0.3, 0.12],
  },
  {
    id: "seat",
    label: "Selle",
    phase: 5,
    explodedOffset: [-0.02, 0.62, 0],
    anchor: [-0.25, 0.86, 0],
    annotate: true,
  },
  {
    id: "handlebar",
    label: "Guidon",
    phase: 5,
    explodedOffset: [0.32, 0.78, 0],
    anchor: [0.42, 1.04, 0],
    annotate: true,
  },
  {
    id: "dashboard",
    label: "Tableau de bord",
    phase: 5,
    explodedOffset: [0.52, 0.62, 0],
    anchor: [0.5, 1.0, 0.1],
  },
  {
    id: "windscreen",
    label: "Pare-brise",
    phase: 5,
    explodedOffset: [0.72, 0.92, 0],
    anchor: [0.6, 1.22, 0],
    annotate: true,
  },
  {
    id: "rearLuggageRack",
    label: "Porte-bagages arrière",
    phase: 5,
    explodedOffset: [-0.5, 0.6, 0],
    anchor: [-0.86, 0.84, 0],
  },
  {
    id: "centralHeadlight",
    label: "Phare central",
    phase: 6,
    explodedOffset: [0.95, 0.24, 0],
    anchor: [0.82, 0.74, 0.12],
  },
  {
    id: "xLedLighting",
    label: "Éclairage LED en X",
    phase: 6,
    explodedOffset: [0.92, 0.36, 0.16],
    anchor: [0.84, 0.82, 0.16],
    annotate: true,
  },
  {
    id: "auxiliaryLights",
    label: "Feux auxiliaires",
    phase: 6,
    explodedOffset: [0.86, 0.06, 0.44],
    anchor: [0.74, 0.6, 0.36],
    annotate: true,
  },
  {
    id: "rearLighting",
    label: "Éclairage arrière",
    phase: 6,
    explodedOffset: [-0.78, 0.16, -0.1],
    anchor: [-0.94, 0.64, 0],
  },
];

export interface AssemblyPhase {
  /** Numéro de chapitre affiché (1 à 7). */
  number: number;
  id: string;
  label: string;
  /** Bornes de progression sur le scroll global (0 à 1). */
  range: [number, number];
  heading: string;
  supporting?: string;
  /** Libellés techniques vérifiés affichés en marge de la scène. */
  markers: string[];
}

export const assemblyPhases: AssemblyPhase[] = [
  {
    number: 1,
    id: "ingenierie",
    label: "Ingénierie",
    range: [0, 0.15],
    heading: "Chaque détail compte.",
    supporting: "Une identité affirmée, jusque dans les moindres détails.",
    markers: ["Châssis", "Moteur", "Transmission", "Carrosserie", "Éclairage"],
  },
  {
    number: 2,
    id: "mecanique",
    label: "Mécanique",
    range: [0.15, 0.3],
    heading: "La puissance au cœur du design.",
    markers: ["Châssis", "Moteur", "Transmission", "Échappement"],
  },
  {
    number: 3,
    id: "maitrise",
    label: "Maîtrise",
    range: [0.3, 0.45],
    heading: "Une maîtrise à chaque instant.",
    markers: ["Roue avant", "Roue arrière", "Suspension", "Freinage"],
  },
  {
    number: 4,
    id: "caractere",
    label: "Caractère",
    range: [0.45, 0.65],
    heading: "Un caractère affirmé.",
    markers: ["Panneaux latéraux", "Carrosserie avant", "Garde-boue", "Plancher"],
  },
  {
    number: 5,
    id: "finition",
    label: "Finition",
    range: [0.65, 0.8],
    heading: "Pensée pour la route.",
    markers: ["Selle", "Guidon", "Pare-brise", "Porte-bagages"],
  },
  {
    number: 6,
    id: "signature",
    label: "Signature",
    range: [0.8, 0.9],
    heading: "Une signature qui ne passe pas inaperçue.",
    markers: ["Éclairage LED en X", "Phare central", "Feux auxiliaires"],
  },
  {
    number: 7,
    id: "revelation",
    label: "Révélation",
    range: [0.9, 1],
    heading: "BMA FIGHTER 125",
    supporting: "PRÊT À ROULER.",
    markers: [],
  },
];

export const COMPONENT_IDS = assemblyComponents.map((component) => component.id);

export function getComponentsByPhase(phase: number): AssemblyComponent[] {
  return assemblyComponents.filter((component) => component.phase === phase);
}

export function getComponent(id: ComponentId): AssemblyComponent {
  const component = assemblyComponents.find((item) => item.id === id);
  if (!component) {
    throw new Error(`Composant d'assemblage inconnu : ${id}`);
  }
  return component;
}
