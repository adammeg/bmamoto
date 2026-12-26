import type { ComponentId } from "@/config/assembly";

/**
 * Correspondance entre les identifiants stables de composants et les noms de
 * nœuds attendus dans le GLB officiel (ou dans le modèle de développement).
 *
 * Le GLB officiel doit exposer un nœud par composant nommé exactement comme
 * ci-dessous (sensible à la casse, sans accent ni espace). Les enfants d'un
 * nœud composant (maillages, sous-groupes) suivent automatiquement le parent.
 * Un nom préfixé par celui du composant (`front_wheel_rim`, `front_wheel.001`)
 * est également reconnu s'il n'est pas déjà enfant d'un nœud composant.
 */
export type MeshMapping = Record<ComponentId, string[]>;

export const defaultMeshMapping: MeshMapping = {
  chassis: ["chassis"],
  engine: ["engine"],
  transmission: ["transmission"],
  exhaust: ["exhaust"],
  frontWheel: ["front_wheel"],
  rearWheel: ["rear_wheel"],
  frontSuspension: ["front_suspension"],
  rearSuspension: ["rear_suspension"],
  frontBraking: ["front_braking"],
  rearBraking: ["rear_braking"],
  frontMudguard: ["front_mudguard"],
  rearMudguard: ["rear_mudguard"],
  handlebar: ["handlebar"],
  dashboard: ["dashboard"],
  windscreen: ["windscreen"],
  leftBodyPanel: ["body_panel_left"],
  rightBodyPanel: ["body_panel_right"],
  frontBodywork: ["front_bodywork"],
  floorboard: ["floorboard"],
  seat: ["seat"],
  rearLuggageRack: ["rear_luggage_rack"],
  centralHeadlight: ["central_headlight"],
  xLedLighting: ["x_led_lighting"],
  auxiliaryLights: ["auxiliary_lights"],
  rearLighting: ["rear_lighting"],
};

export const meshToComponent: Record<string, ComponentId> = Object.entries(
  defaultMeshMapping,
).reduce<Record<string, ComponentId>>((acc, [id, nodes]) => {
  for (const node of nodes) {
    acc[node] = id as ComponentId;
  }
  return acc;
}, {});

/** Liste des nœuds composants (noms exacts, minuscules) pour la recherche par préfixe. */
const lowerMeshToComponent: Array<[string, ComponentId]> = Object.entries(meshToComponent).map(
  ([node, id]) => [node.toLowerCase(), id],
);

/** Résout un nom de nœud GLB vers un identifiant de composant, ou `undefined`. */
export function resolveComponentId(nodeName: string): ComponentId | undefined {
  const name = nodeName.trim();
  if (!name) return undefined;
  const lower = name.toLowerCase();
  const exact = meshToComponent[name] ?? meshToComponent[lower];
  if (exact) return exact;
  for (const [node, id] of lowerMeshToComponent) {
    if (lower.startsWith(`${node}_`) || lower.startsWith(`${node}.`)) return id;
  }
  return undefined;
}
