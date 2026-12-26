"use client";

import { useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { MathUtils, Vector3, type PerspectiveCamera } from "three";
import { getCameraState, type AssemblyStore } from "@/lib/assembly-engine";

interface CameraControllerProps {
  store: AssemblyStore;
}

/**
 * Pilote la caméra à partir des keyframes (`cameraKeyframes`) : position,
 * point visé et champ de vision sont interpolés de façon pure depuis la
 * progression du scroll, puis amortis dans la frame pour rester fluides.
 */
export default function CameraController({ store }: CameraControllerProps) {
  const { camera } = useThree();
  const desiredPosition = useRef(new Vector3());
  const desiredTarget = useRef(new Vector3());
  const currentTarget = useRef(new Vector3(0.05, 0.7, 0));
  const initialised = useRef(false);

  /* eslint-disable react-hooks/immutability -- La caméra Three.js est pilotée impérativement dans la boucle de rendu (useFrame). */
  useFrame((_, delta) => {
    const state = getCameraState(store.progress);
    const dt = Math.min(delta, 0.05);
    const alpha = initialised.current ? 1 - Math.exp(-7 * dt) : 1;
    initialised.current = true;

    desiredPosition.current.set(state.position[0], state.position[1], state.position[2]);
    desiredTarget.current.set(state.target[0], state.target[1], state.target[2]);

    camera.position.lerp(desiredPosition.current, alpha);
    currentTarget.current.lerp(desiredTarget.current, alpha);
    camera.lookAt(currentTarget.current);

    const perspective = camera as PerspectiveCamera;
    if (typeof perspective.fov === "number") {
      const nextFov = MathUtils.damp(perspective.fov, state.fov, 7, dt);
      if (Math.abs(nextFov - perspective.fov) > 0.001) {
        perspective.fov = nextFov;
        perspective.updateProjectionMatrix();
      }
    }
  });
  /* eslint-enable react-hooks/immutability */

  return null;
}
