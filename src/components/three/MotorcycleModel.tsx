"use client";

import { useLayoutEffect, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import {
  Euler,
  Mesh,
  Quaternion,
  Vector3,
  type Object3D,
} from "three";
import { getComponent, type ComponentId } from "@/config/assembly";
import { resolveComponentId } from "@/config/mesh-mapping";
import { getComponentAssembly, type AssemblyStore } from "@/lib/assembly-engine";

interface MotorcycleModelProps {
  url: string;
  mobileUrl?: string;
  /** Composants réellement animés (tous ceux reconnus si omis). */
  components?: ComponentId[];
  scale?: number;
  offset?: [number, number, number];
  store: AssemblyStore;
}

interface AnimatedNode {
  componentId: ComponentId;
  node: Object3D;
  basePosition: Vector3;
  baseQuaternion: Quaternion;
}

/**
 * Charge le GLB officiel et anime ses nœuds composants.
 *
 * - Les transformées d'origine du fichier (position, rotation, échelle du
 *   nœud et de ses parents) sont conservées : seul un décalage éclaté est
 *   ajouté à la position de base, et la rotation éclatée est composée en
 *   quaternion (slerp via `Quaternion.multiply` sur la base).
 * - Seuls les nœuds racine correspondant à un composant sont animés ; leurs
 *   enfants suivent automatiquement.
 */
export default function MotorcycleModel({
  url,
  mobileUrl,
  components,
  scale = 1,
  offset = [0, 0, 0],
  store,
}: MotorcycleModelProps) {
  const chosenUrl = useMemo(() => {
    if (mobileUrl && typeof window !== "undefined" && window.matchMedia("(max-width: 767px)").matches) {
      return mobileUrl;
    }
    return url;
  }, [url, mobileUrl]);

  const { scene } = useGLTF(chosenUrl);

  const animatedNodes = useMemo<AnimatedNode[]>(() => {
    const allowed = components ? new Set<string>(components) : null;
    const found: AnimatedNode[] = [];

    const visit = (object: Object3D, underMatched: boolean) => {
      let matchedHere = underMatched;
      if (!underMatched && object !== scene) {
        const componentId = resolveComponentId(object.name ?? "");
        if (componentId && (!allowed || allowed.has(componentId))) {
          found.push({
            componentId,
            node: object,
            basePosition: object.position.clone(),
            baseQuaternion: object.quaternion.clone(),
          });
          matchedHere = true;
        }
      }
      for (const child of object.children) {
        visit(child, matchedHere);
      }
    };
    visit(scene, false);
    return found;
  }, [scene, components]);

  useLayoutEffect(() => {
    scene.traverse((object) => {
      const mesh = object as Mesh;
      if (mesh.isMesh) {
        mesh.castShadow = true;
        mesh.receiveShadow = true;
      }
    });
  }, [scene]);

  const explodedQuaternion = useMemo(() => new Quaternion(), []);
  const explodedEuler = useMemo(() => new Euler(), []);

  useFrame(() => {
    for (const part of animatedNodes) {
      const config = getComponent(part.componentId);
      const factor = getComponentAssembly(config, store.progress);
      const k = 1 - factor;

      part.node.position.set(
        part.basePosition.x + config.explodedOffset[0] * k,
        part.basePosition.y + config.explodedOffset[1] * k,
        part.basePosition.z + config.explodedOffset[2] * k,
      );

      if (config.explodedRotation) {
        explodedEuler.set(
          config.explodedRotation[0],
          config.explodedRotation[1],
          config.explodedRotation[2],
        );
        explodedQuaternion.setFromEuler(explodedEuler);
        part.node.quaternion.copy(part.baseQuaternion).multiply(explodedQuaternion);
      } else {
        part.node.quaternion.copy(part.baseQuaternion);
      }
    }
  });

  return <primitive object={scene} scale={scale} position={offset} />;
}
