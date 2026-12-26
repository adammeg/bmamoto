"use client";

import { ContactShadows, Environment, Lightformer } from "@react-three/drei";

/**
 * Éclairage studio de la scène 3D : environnement procédural (aucun HDRI
 * externe, donc aucune requête réseau), trépied de lumières directionnelles,
 * accent rouge, sol sombre et ombres de contact.
 */
export default function SceneLighting() {
  return (
    <>
      <fog attach="fog" args={["#050506", 8, 17]} />
      <ambientLight intensity={0.24} />

      {/* Lumière clé (avant-droite, projetant les ombres) */}
      <directionalLight
        castShadow
        position={[3.6, 4.8, 3.4]}
        intensity={2.2}
        color="#ffffff"
        shadow-mapSize={[1024, 1024]}
        shadow-camera-near={0.5}
        shadow-camera-far={14}
        shadow-camera-left={-2.4}
        shadow-camera-right={2.4}
        shadow-camera-top={2.4}
        shadow-camera-bottom={-2.4}
        shadow-bias={-0.0004}
        shadow-normalBias={0.02}
      />

      {/* Contre-jour */}
      <directionalLight position={[-2.8, 3.2, -3.8]} intensity={1.5} color="#ffffff" />

      {/* Débouchage avant-gauche */}
      <directionalLight position={[-3.6, 2.0, 2.6]} intensity={0.7} color="#bcd2ff" />

      {/* Accent rouge (arrière) */}
      <pointLight position={[0.4, 1.1, -2.8]} intensity={9} distance={7} color="#e10600" />

      <Environment resolution={256} frames={1}>
        <group rotation={[0, Math.PI * 0.08, 0]}>
          <Lightformer
            form="rect"
            intensity={3.2}
            color="#ffffff"
            position={[0, 3.6, 1.8]}
            rotation={[Math.PI / 2, 0, 0]}
            scale={[5.5, 2.2, 1]}
          />
          <Lightformer
            form="rect"
            intensity={1.7}
            color="#9fb6d8"
            position={[-4.2, 1.6, 0.4]}
            rotation={[0, Math.PI / 2, 0]}
            scale={[6, 1.3, 1]}
          />
          <Lightformer
            form="rect"
            intensity={1.3}
            color="#ffffff"
            position={[4.2, 1.6, 0.8]}
            rotation={[0, -Math.PI / 2, 0]}
            scale={[5, 1, 1]}
          />
          <Lightformer
            form="ring"
            intensity={2.4}
            color="#e10600"
            position={[0.6, 1.3, -4.2]}
            scale={2.4}
          />
        </group>
      </Environment>

      {/* Sol */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.002, 0]} receiveShadow>
        <planeGeometry args={[42, 42]} />
        <meshStandardMaterial color="#020203" roughness={0.92} metalness={0.05} envMapIntensity={0.18} />
      </mesh>

      <ContactShadows
        position={[0, 0.002, 0]}
        opacity={0.72}
        scale={5.4}
        blur={2.4}
        far={1.5}
        resolution={512}
        color="#000000"
      />
    </>
  );
}
