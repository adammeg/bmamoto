"use client";

import { useEffect, useMemo, useRef, type ReactNode } from "react";
import { useFrame } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import { getComponent, type ComponentId, type Vec3 } from "@/config/assembly";
import {
  getComponentAssembly,
  getLightLevel,
  getScreenLevel,
  type AssemblyStore,
} from "@/lib/assembly-engine";

/**
 * MODÈLE 3D DE DÉVELOPPEMENT — NON DÉFINITIF.
 *
 * Ce scooter procédural (primitives + profils extrudés) sert uniquement à
 * valider l'architecture d'assemblage, la caméra, les lumières et les
 * annotations. Il ne représente PAS fidèlement la BMA Fighter 125 et n'est
 * jamais affiché en mode production (`NEXT_PUBLIC_3D_MODE=photo` par défaut).
 *
 * Repère : avant du véhicule vers +X, haut vers +Y, droite vers +Z.
 * Roues au sol (y = 0), rayon 0,30 m, empattement 1,42 m.
 */

// ---------------------------------------------------------------------------
// Profils et géométries
// ---------------------------------------------------------------------------

type Point2 = readonly [number, number];

function shapeFrom(points: ReadonlyArray<Point2>): THREE.Shape {
  let area = 0;
  for (let i = 0; i < points.length; i += 1) {
    const [x1, y1] = points[i];
    const [x2, y2] = points[(i + 1) % points.length];
    area += x1 * y2 - x2 * y1;
  }
  const ordered = area < 0 ? [...points].reverse() : points;
  const shape = new THREE.Shape();
  ordered.forEach(([x, y], index) => (index === 0 ? shape.moveTo(x, y) : shape.lineTo(x, y)));
  shape.closePath();
  return shape;
}

function extrudeProfile(points: ReadonlyArray<Point2>, depth: number, zOffset: number, bevel = 0) {
  const geometry = new THREE.ExtrudeGeometry(shapeFrom(points), {
    depth,
    bevelEnabled: bevel > 0,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 3,
    curveSegments: 12,
  });
  geometry.translate(0, 0, zOffset);
  geometry.computeVertexNormals();
  return geometry;
}

/** Profil de la tête de fourche avant (plan XY, extrudé sur Z). */
const COWL_PROFILE: Point2[] = [
  [0.56, 1.02],
  [0.80, 0.96],
  [0.94, 0.82],
  [0.955, 0.68],
  [0.86, 0.57],
  [0.66, 0.545],
  [0.55, 0.66],
  [0.52, 0.86],
];

/** Profil du panneau latéral arrière (plan XY, extrudé sur Z). */
const PANEL_PROFILE: Point2[] = [
  [-0.06, 0.70],
  [-0.30, 0.80],
  [-0.58, 0.88],
  [-0.86, 0.84],
  [-0.97, 0.74],
  [-0.92, 0.62],
  [-0.72, 0.52],
  [-0.42, 0.49],
  [-0.20, 0.55],
  [-0.08, 0.60],
];

function makeWindscreenGeometry(): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(-0.10, -0.14);
  shape.lineTo(0.06, -0.14);
  shape.quadraticCurveTo(0.11, 0.02, 0.04, 0.16);
  shape.quadraticCurveTo(-0.01, 0.25, -0.06, 0.3);
  shape.quadraticCurveTo(-0.13, 0.14, -0.15, 0.0);
  shape.closePath();
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: 0.4,
    bevelEnabled: true,
    bevelThickness: 0.006,
    bevelSize: 0.006,
    bevelSegments: 2,
    curveSegments: 16,
  });
  geometry.translate(0, 0, -0.2);
  geometry.computeVertexNormals();
  return geometry;
}

// ---------------------------------------------------------------------------
// Textures procédurales (canvas)
// ---------------------------------------------------------------------------

function makeScreenTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 288;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#04070c";
    ctx.fillRect(0, 0, 512, 288);
    ctx.strokeStyle = "rgba(120,200,255,0.35)";
    ctx.lineWidth = 4;
    ctx.strokeRect(10, 10, 492, 268);
    ctx.fillStyle = "#e10600";
    ctx.fillRect(26, 24, 8, 40);
    ctx.fillStyle = "#eaf6ff";
    ctx.font = "bold 34px Arial, sans-serif";
    ctx.fillText("BMA", 46, 56);
    ctx.fillStyle = "rgba(200,230,255,0.62)";
    ctx.font = "bold 20px Arial, sans-serif";
    ctx.fillText("FIGHTER 125", 302, 52);
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 150px Arial, sans-serif";
    ctx.fillText("00", 34, 198);
    ctx.fillStyle = "rgba(160,215,255,0.88)";
    ctx.font = "bold 34px Arial, sans-serif";
    ctx.fillText("km/h", 252, 192);
    for (let i = 0; i < 14; i += 1) {
      ctx.fillStyle = i < 4 ? "#e10600" : i < 10 ? "rgba(190,230,255,0.85)" : "rgba(120,150,180,0.35)";
      ctx.fillRect(34 + i * 32, 226, 22, 16);
    }
    ctx.fillStyle = "rgba(190,230,255,0.7)";
    ctx.fillRect(34, 262, 444, 2);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

function makeDecalTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 640;
  canvas.height = 200;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.clearRect(0, 0, 640, 200);
    ctx.save();
    ctx.transform(1, 0, -0.18, 1, 34, 0);
    ctx.fillStyle = "#f1f2f3";
    ctx.font = "900 104px Arial, sans-serif";
    ctx.fillText("BMA", 10, 124);
    ctx.fillStyle = "#e10600";
    ctx.fillRect(306, 42, 16, 86);
    ctx.fillStyle = "rgba(241,243,245,0.94)";
    ctx.font = "bold 50px Arial, sans-serif";
    ctx.fillText("FIGHTER", 340, 104);
    ctx.fillStyle = "rgba(241,243,245,0.62)";
    ctx.font = "bold 26px Arial, sans-serif";
    ctx.fillText("125", 606, 104);
    ctx.restore();
    ctx.strokeStyle = "rgba(225,6,0,0.9)";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(16, 164);
    ctx.lineTo(626, 164);
    ctx.stroke();
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

// ---------------------------------------------------------------------------
// Matériaux
// ---------------------------------------------------------------------------

function createMaterials(screenTexture: THREE.Texture, decalTexture: THREE.Texture) {
  const standard = (params: THREE.MeshStandardMaterialParameters) =>
    new THREE.MeshStandardMaterial(params);
  return {
    body: new THREE.MeshPhysicalMaterial({
      color: "#15171b",
      metalness: 0.55,
      roughness: 0.3,
      clearcoat: 0.9,
      clearcoatRoughness: 0.14,
    }),
    bodyMatte: standard({ color: "#1a1c20", metalness: 0.25, roughness: 0.6 }),
    plastic: standard({ color: "#0e0f11", metalness: 0.1, roughness: 0.74 }),
    seat: standard({ color: "#0b0b0d", metalness: 0.05, roughness: 0.88 }),
    metalDark: standard({ color: "#2a2e34", metalness: 0.85, roughness: 0.34 }),
    metal: standard({ color: "#9ba2aa", metalness: 0.95, roughness: 0.22 }),
    steel: standard({ color: "#474d55", metalness: 0.9, roughness: 0.3 }),
    gold: standard({ color: "#8a6a2f", metalness: 0.9, roughness: 0.32 }),
    red: standard({ color: "#c20500", metalness: 0.3, roughness: 0.4 }),
    tyre: standard({ color: "#08080a", metalness: 0.0, roughness: 0.96 }),
    alloy: standard({ color: "#121316", metalness: 0.9, roughness: 0.28 }),
    glass: new THREE.MeshPhysicalMaterial({
      color: "#9db0c1",
      metalness: 0.0,
      roughness: 0.06,
      transparent: true,
      opacity: 0.3,
      clearcoat: 1,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
    screen: standard({
      color: "#0a0f16",
      map: screenTexture,
      emissive: new THREE.Color("#bfe4ff"),
      emissiveMap: screenTexture,
      emissiveIntensity: 0.2,
      roughness: 0.25,
      metalness: 0.3,
    }),
    decal: new THREE.MeshBasicMaterial({
      map: decalTexture,
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      side: THREE.DoubleSide,
      toneMapped: false,
    }),
    xLed: standard({
      color: "#3a4352",
      emissive: new THREE.Color("#d6e6ff"),
      emissiveIntensity: 0.06,
      roughness: 0.3,
      metalness: 0.2,
      toneMapped: false,
    }),
    headlight: standard({
      color: "#3b3b39",
      emissive: new THREE.Color("#fff1d6"),
      emissiveIntensity: 0.05,
      roughness: 0.2,
      metalness: 0.1,
      toneMapped: false,
    }),
    aux: standard({
      color: "#3a3833",
      emissive: new THREE.Color("#ffe6bd"),
      emissiveIntensity: 0.05,
      roughness: 0.25,
      metalness: 0.1,
      toneMapped: false,
    }),
    tail: standard({
      color: "#4a0907",
      emissive: new THREE.Color("#ff1b10"),
      emissiveIntensity: 0.16,
      roughness: 0.3,
      metalness: 0.1,
      toneMapped: false,
    }),
    reflector: standard({
      color: "#7a1410",
      emissive: new THREE.Color("#ff3424"),
      emissiveIntensity: 0.25,
      roughness: 0.4,
      metalness: 0.2,
    }),
  };
}

type Materials = ReturnType<typeof createMaterials>;

// ---------------------------------------------------------------------------
// Composants
// ---------------------------------------------------------------------------

interface AssemblyPartProps {
  id: ComponentId;
  store: AssemblyStore;
  position?: Vec3;
  children: ReactNode;
}

/**
 * Groupe de composant animé par le moteur d'assemblage (`getComponentAssembly`).
 * La position/rotation de base est capturée au premier rendu : le composant
 * dérive vers sa position éclatée (décalage + rotation en quaternion) quand la
 * progression approche le début de son chapitre, puis revient à sa place.
 */
function AssemblyPart({ id, store, position = [0, 0, 0], children }: AssemblyPartProps) {
  const ref = useRef<THREE.Group>(null);
  const config = useMemo(() => getComponent(id), [id]);
  const basePosition = useMemo(() => new THREE.Vector3(), []);
  const baseQuaternion = useMemo(() => new THREE.Quaternion(), []);
  const explodedQuaternion = useMemo(() => new THREE.Quaternion(), []);
  const explodedTarget = useMemo(() => new THREE.Quaternion(), []);
  const explodedEuler = useMemo(() => new THREE.Euler(), []);
  const captured = useRef(false);

  useFrame(() => {
    const group = ref.current;
    if (!group) return;
    if (!captured.current) {
      basePosition.copy(group.position);
      baseQuaternion.copy(group.quaternion);
      if (config.explodedRotation) {
        explodedEuler.set(
          config.explodedRotation[0],
          config.explodedRotation[1],
          config.explodedRotation[2],
        );
        explodedQuaternion.setFromEuler(explodedEuler);
        explodedTarget.copy(baseQuaternion).multiply(explodedQuaternion);
      }
      captured.current = true;
    }

    const factor = getComponentAssembly(config, store.progress);
    const k = 1 - factor;
    group.position.set(
      basePosition.x + config.explodedOffset[0] * k,
      basePosition.y + config.explodedOffset[1] * k,
      basePosition.z + config.explodedOffset[2] * k,
    );
    if (config.explodedRotation) {
      group.quaternion.slerpQuaternions(baseQuaternion, explodedTarget, k);
    } else {
      group.quaternion.copy(baseQuaternion);
    }
  });

  return (
    <group ref={ref} name={id} position={position}>
      {children}
    </group>
  );
}

function WheelModel({ materials, wide = false }: { materials: Materials; wide?: boolean }) {
  const tube = wide ? 0.086 : 0.072;
  const knobs = Array.from({ length: 16 }, (_, index) => (index / 16) * Math.PI * 2);
  const spokes = Array.from({ length: 5 }, (_, index) => (index * Math.PI) / 5);

  return (
    <group>
      {/* Pneu */}
      <mesh material={materials.tyre}>
        <torusGeometry args={[0.3 - tube, tube, 18, 56]} />
      </mesh>
      {knobs.map((angle, index) => (
        <mesh
          key={index}
          material={materials.tyre}
          position={[Math.cos(angle) * 0.292, Math.sin(angle) * 0.292, 0]}
          rotation={[0, 0, angle]}
        >
          <boxGeometry args={[0.036, 0.05, wide ? 0.185 : 0.16]} />
        </mesh>
      ))}
      {/* Jante et bâtons */}
      <mesh material={materials.alloy}>
        <torusGeometry args={[0.165, 0.02, 12, 44]} />
      </mesh>
      <mesh material={materials.alloy} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.045, 0.045, 0.1, 24]} />
      </mesh>
      {spokes.map((angle, index) => (
        <mesh key={index} material={materials.alloy} rotation={[0, 0, angle]}>
          <boxGeometry args={[0.33, 0.03, 0.04]} />
        </mesh>
      ))}
      {/* Bagues d'étanchéité décoratives */}
      <mesh material={materials.steel} rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.046]}>
        <cylinderGeometry args={[0.062, 0.062, 0.01, 24]} />
      </mesh>
    </group>
  );
}

// ---------------------------------------------------------------------------
// Modèle complet
// ---------------------------------------------------------------------------

export default function DevelopmentFighterModel({ store }: { store: AssemblyStore }) {
  const rootRef = useRef<THREE.Group>(null);
  const headLightRef = useRef<THREE.PointLight>(null);
  const auxLeftRef = useRef<THREE.PointLight>(null);
  const auxRightRef = useRef<THREE.PointLight>(null);
  const tailLightRef = useRef<THREE.PointLight>(null);

  const screenTexture = useMemo(() => makeScreenTexture(), []);
  const decalTexture = useMemo(() => makeDecalTexture(), []);
  const materials = useMemo(
    () => createMaterials(screenTexture, decalTexture),
    [screenTexture, decalTexture],
  );
  const geometries = useMemo(
    () => ({
      cowl: extrudeProfile(COWL_PROFILE, 0.38, -0.19, 0.02),
      panelRight: extrudeProfile(PANEL_PROFILE, 0.05, 0.155, 0.014),
      panelLeft: extrudeProfile(PANEL_PROFILE, 0.05, -0.205, 0.014),
      windscreen: makeWindscreenGeometry(),
    }),
    [],
  );

  // Ombres portées/reçues + exceptions (verre, décals, écran).
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const excluded = new Set<THREE.Material>([materials.glass, materials.decal, materials.screen]);
    root.traverse((object) => {
      const mesh = object as THREE.Mesh;
      if (!mesh.isMesh) return;
      mesh.castShadow = !excluded.has(mesh.material as THREE.Material);
      mesh.receiveShadow = true;
    });
  }, [materials]);

  // Libération des ressources GPU au démontage.
  useEffect(
    () => () => {
      Object.values(geometries).forEach((geometry) => geometry.dispose());
      Object.values(materials).forEach((material) => material.dispose());
      screenTexture.dispose();
      decalTexture.dispose();
    },
    [geometries, materials, screenTexture, decalTexture],
  );

  // Niveaux d'allumage : phares, signature en X, écran de tableau de bord.
  /* eslint-disable react-hooks/immutability -- Les matériaux Three.js sont mutants par nature : leurs intensités émissives sont mises à jour dans la boucle de rendu. */
  useFrame(() => {
    const light = getLightLevel(store.progress);
    const screen = getScreenLevel(store.progress);
    materials.xLed.emissiveIntensity = 0.06 + 4.2 * light;
    materials.headlight.emissiveIntensity = 0.05 + 4.4 * light;
    materials.aux.emissiveIntensity = 0.05 + 4.0 * light;
    materials.tail.emissiveIntensity = 0.16 + 2.6 * light;
    materials.screen.emissiveIntensity = 0.12 + 1.5 * screen;
    if (headLightRef.current) headLightRef.current.intensity = 16 * light;
    if (auxLeftRef.current) auxLeftRef.current.intensity = 8 * light;
    if (auxRightRef.current) auxRightRef.current.intensity = 8 * light;
    if (tailLightRef.current) tailLightRef.current.intensity = 6 * light;
  });
  /* eslint-enable react-hooks/immutability */

  return (
    <group ref={rootRef} name="bma_fighter_125_dev">
      {/* ---------------- Châssis ---------------- */}
      <AssemblyPart id="chassis" store={store}>
        <RoundedBox
          args={[0.9, 0.12, 0.26]}
          radius={0.03}
          smoothness={3}
          position={[-0.14, 0.36, 0]}
          rotation={[0, 0, -0.04]}
          material={materials.metalDark}
        />
        <mesh position={[0.535, 0.84, 0]} rotation={[0, 0, 0.37]} material={materials.metalDark}>
          <cylinderGeometry args={[0.05, 0.056, 0.36, 20]} />
        </mesh>
        <mesh position={[-0.46, 0.64, 0]} rotation={[0, 0, 0.22]} material={materials.metalDark}>
          <boxGeometry args={[0.6, 0.06, 0.22]} />
        </mesh>
        {[-0.11, 0.11].map((z) => (
          <mesh
            key={z}
            position={[-0.07, 0.5, z]}
            rotation={[0, 0, -0.32]}
            material={materials.metalDark}
          >
            <boxGeometry args={[0.5, 0.045, 0.04]} />
          </mesh>
        ))}
      </AssemblyPart>

      {/* ---------------- Moteur ---------------- */}
      <AssemblyPart id="engine" store={store} position={[0.02, 0.42, 0]}>
        <RoundedBox
          args={[0.4, 0.3, 0.28]}
          radius={0.04}
          smoothness={3}
          material={materials.metalDark}
        />
        <mesh position={[-0.24, 0.04, 0]} rotation={[Math.PI / 2, 0, 0]} material={materials.metal}>
          <cylinderGeometry args={[0.13, 0.13, 0.27, 28]} />
        </mesh>
        <RoundedBox
          args={[0.2, 0.2, 0.24]}
          radius={0.03}
          smoothness={3}
          position={[-0.16, 0.16, 0]}
          rotation={[0, 0, 0.3]}
          material={materials.metalDark}
        />
        <mesh position={[0.06, -0.02, 0.145]} rotation={[Math.PI / 2, 0, 0]} material={materials.steel}>
          <cylinderGeometry args={[0.13, 0.13, 0.05, 28]} />
        </mesh>
        {[-0.06, 0, 0.06].map((offset) => (
          <mesh
            key={offset}
            position={[-0.16, 0.16 + offset, 0.13]}
            rotation={[0, 0, 0.3]}
            material={materials.metal}
          >
            <boxGeometry args={[0.2, 0.016, 0.012]} />
          </mesh>
        ))}
      </AssemblyPart>

      {/* ---------------- Transmission ---------------- */}
      <AssemblyPart id="transmission" store={store} position={[-0.3, 0.36, 0.14]}>
        <RoundedBox
          args={[0.66, 0.11, 0.09]}
          radius={0.035}
          smoothness={3}
          position={[-0.2, -0.02, 0]}
          rotation={[0, 0, -0.06]}
          material={materials.metalDark}
        />
        <mesh position={[0.05, 0.04, 0.02]} rotation={[Math.PI / 2, 0, 0]} material={materials.metalDark}>
          <cylinderGeometry args={[0.13, 0.15, 0.09, 24]} />
        </mesh>
        <mesh position={[-0.37, -0.03, 0.075]} rotation={[Math.PI / 2, 0, 0]} material={materials.steel}>
          <cylinderGeometry args={[0.15, 0.15, 0.02, 28]} />
        </mesh>
        <RoundedBox
          args={[0.16, 0.1, 0.11]}
          radius={0.02}
          smoothness={3}
          position={[-0.3, 0, 0]}
          material={materials.steel}
        />
      </AssemblyPart>

      {/* ---------------- Échappement ---------------- */}
      <AssemblyPart id="exhaust" store={store} position={[-0.55, 0.3, 0.24]}>
        <mesh position={[-0.1, 0, 0]} rotation={[0, 0, Math.PI / 2 - 0.1]} material={materials.metal}>
          <cylinderGeometry args={[0.072, 0.082, 0.44, 28]} />
        </mesh>
        <mesh position={[0.16, 0, 0]} rotation={[0, 0, -Math.PI / 2]} material={materials.metal}>
          <coneGeometry args={[0.085, 0.16, 24]} />
        </mesh>
        <mesh position={[-0.36, 0, 0]} rotation={[0, 0, Math.PI / 2 - 0.1]} material={materials.metalDark}>
          <cylinderGeometry args={[0.03, 0.036, 0.08, 20]} />
        </mesh>
        <RoundedBox
          args={[0.26, 0.035, 0.05]}
          radius={0.012}
          smoothness={2}
          position={[-0.12, 0.085, 0]}
          rotation={[0, 0, -0.1]}
          material={materials.bodyMatte}
        />
        <mesh position={[0.2, -0.06, -0.08]} rotation={[0, 0, Math.PI / 2]} material={materials.steel}>
          <cylinderGeometry args={[0.025, 0.025, 0.42, 16]} />
        </mesh>
      </AssemblyPart>

      {/* ---------------- Roue avant ---------------- */}
      <AssemblyPart id="frontWheel" store={store} position={[0.74, 0.3, 0]}>
        <WheelModel materials={materials} />
      </AssemblyPart>

      {/* ---------------- Roue arrière ---------------- */}
      <AssemblyPart id="rearWheel" store={store} position={[-0.68, 0.3, 0]}>
        <WheelModel materials={materials} wide />
      </AssemblyPart>

      {/* ---------------- Suspension avant ---------------- */}
      <AssemblyPart id="frontSuspension" store={store} position={[0.62, 0.64, 0]}>
        {[-0.105, 0.105].map((z) => (
          <group key={z}>
            <mesh position={[-0.025, 0.09, z]} rotation={[0, 0, 0.37]} material={materials.gold}>
              <cylinderGeometry args={[0.024, 0.024, 0.6, 18]} />
            </mesh>
            <mesh position={[0.055, -0.17, z]} rotation={[0, 0, 0.37]} material={materials.metalDark}>
              <cylinderGeometry args={[0.034, 0.03, 0.34, 18]} />
            </mesh>
          </group>
        ))}
        <RoundedBox
          args={[0.11, 0.05, 0.27]}
          radius={0.02}
          smoothness={3}
          position={[-0.13, 0.345, 0]}
          rotation={[0, 0, 0.37]}
          material={materials.metalDark}
        />
        <RoundedBox
          args={[0.11, 0.04, 0.27]}
          radius={0.02}
          smoothness={3}
          position={[-0.075, 0.205, 0]}
          rotation={[0, 0, 0.37]}
          material={materials.metalDark}
        />
      </AssemblyPart>

      {/* ---------------- Suspension arrière ---------------- */}
      <AssemblyPart id="rearSuspension" store={store} position={[-0.47, 0.46, 0.02]}>
        <mesh rotation={[0, 0, -0.52]} material={materials.metal}>
          <cylinderGeometry args={[0.026, 0.026, 0.36, 16]} />
        </mesh>
        <mesh rotation={[0, 0, -0.52]} material={materials.red}>
          <cylinderGeometry args={[0.048, 0.048, 0.19, 20]} />
        </mesh>
        <mesh position={[0, 0, 0]} rotation={[0, 0, -0.52]} material={materials.metalDark}>
          <cylinderGeometry args={[0.056, 0.056, 0.03, 20]} />
        </mesh>
      </AssemblyPart>

      {/* ---------------- Freinage avant ---------------- */}
      <AssemblyPart id="frontBraking" store={store} position={[0.74, 0.3, 0.112]}>
        <mesh rotation={[Math.PI / 2, 0, 0]} material={materials.metal}>
          <cylinderGeometry args={[0.126, 0.126, 0.008, 40]} />
        </mesh>
        <mesh position={[0, 0, 0.004]} rotation={[Math.PI / 2, 0, 0]} material={materials.metalDark}>
          <cylinderGeometry args={[0.058, 0.058, 0.014, 24]} />
        </mesh>
        <RoundedBox
          args={[0.095, 0.052, 0.05]}
          radius={0.016}
          smoothness={3}
          position={[-0.085, 0.072, 0.008]}
          rotation={[0, 0, 0.55]}
          material={materials.plastic}
        />
        <mesh position={[-0.07, 0.058, 0.036]} rotation={[0, 0, 0.55]} material={materials.red}>
          <boxGeometry args={[0.045, 0.018, 0.005]} />
        </mesh>
      </AssemblyPart>

      {/* ---------------- Freinage arrière ---------------- */}
      <AssemblyPart id="rearBraking" store={store} position={[-0.68, 0.3, 0.1]}>
        <mesh rotation={[Math.PI / 2, 0, 0]} material={materials.metal}>
          <cylinderGeometry args={[0.108, 0.108, 0.007, 36]} />
        </mesh>
        <RoundedBox
          args={[0.085, 0.048, 0.045]}
          radius={0.014}
          smoothness={3}
          position={[0.088, 0.06, 0.006]}
          rotation={[0, 0, -0.45]}
          material={materials.plastic}
        />
      </AssemblyPart>

      {/* ---------------- Garde-boue avant ---------------- */}
      <AssemblyPart id="frontMudguard" store={store} position={[0.74, 0.5, 0]}>
        <mesh position={[0, -0.2, 0]} rotation={[0, 0, 0.08]} material={materials.body}>
          <torusGeometry args={[0.335, 0.042, 10, 30, 2.8]} />
        </mesh>
        {[-0.055, 0.055].map((z) => (
          <RoundedBox
            key={z}
            args={[0.2, 0.045, 0.02]}
            radius={0.012}
            smoothness={2}
            position={[0.02, 0.075, z]}
            rotation={[0, 0, 0.12]}
            material={materials.body}
          />
        ))}
      </AssemblyPart>

      {/* ---------------- Garde-boue arrière ---------------- */}
      <AssemblyPart id="rearMudguard" store={store} position={[-0.92, 0.42, 0]}>
        <RoundedBox
          args={[0.34, 0.055, 0.17]}
          radius={0.02}
          smoothness={3}
          position={[0.05, 0.02, 0]}
          rotation={[0, 0, 0.5]}
          material={materials.plastic}
        />
        <RoundedBox
          args={[0.03, 0.16, 0.18]}
          radius={0.012}
          smoothness={2}
          position={[-0.1, -0.02, 0]}
          rotation={[0, 0, 0.35]}
          material={materials.plastic}
        />
        <mesh position={[-0.13, -0.085, 0]} rotation={[0, 0, 0.35]} material={materials.reflector}>
          <boxGeometry args={[0.012, 0.035, 0.12]} />
        </mesh>
      </AssemblyPart>

      {/* ---------------- Guidon ---------------- */}
      <AssemblyPart id="handlebar" store={store} position={[0.43, 1.0, 0]}>
        <mesh rotation={[Math.PI / 2, 0, 0]} material={materials.metalDark}>
          <cylinderGeometry args={[0.016, 0.016, 0.66, 16]} />
        </mesh>
        {[-0.3, 0.3].map((z) => (
          <mesh key={z} position={[0, 0, z]} rotation={[Math.PI / 2, 0, 0]} material={materials.plastic}>
            <cylinderGeometry args={[0.026, 0.026, 0.13, 18]} />
          </mesh>
        ))}
        {[-0.25, 0.25].map((z) => (
          <group key={z}>
            <mesh
              position={[0.045, 0, z]}
              rotation={[0, 0.22 * Math.sign(z), 0]}
              material={materials.metal}
            >
              <boxGeometry args={[0.016, 0.02, 0.15]} />
            </mesh>
            <mesh
              position={[-0.01, 0.115, z + Math.sign(z) * 0.035]}
              rotation={[Math.sign(z) * 0.4, 0, 0.25]}
              material={materials.plastic}
            >
              <cylinderGeometry args={[0.008, 0.01, 0.22, 12]} />
            </mesh>
            <RoundedBox
              args={[0.032, 0.08, 0.14]}
              radius={0.022}
              smoothness={3}
              position={[-0.035, 0.225, z + Math.sign(z) * 0.075]}
              rotation={[Math.sign(z) * 0.25, 0, 0.1]}
              material={materials.plastic}
            />
          </group>
        ))}
        <RoundedBox
          args={[0.07, 0.05, 0.05]}
          radius={0.015}
          smoothness={2}
          position={[0.02, 0.02, 0.23]}
          material={materials.plastic}
        />
      </AssemblyPart>

      {/* ---------------- Tableau de bord ---------------- */}
      <AssemblyPart id="dashboard" store={store} position={[0.47, 1.005, 0]}>
        <group position={[0, 0.03, 0]} rotation={[0, 0, 0.42]}>
          <RoundedBox
            args={[0.075, 0.15, 0.27]}
            radius={0.025}
            smoothness={3}
            material={materials.plastic}
          />
          <mesh position={[-0.045, 0.005, 0]} rotation={[0, -Math.PI / 2, 0]} material={materials.screen}>
            <planeGeometry args={[0.23, 0.125]} />
          </mesh>
        </group>
        <mesh position={[-0.03, -0.04, 0]} rotation={[0, 0, -0.3]} material={materials.plastic}>
          <boxGeometry args={[0.06, 0.07, 0.12]} />
        </mesh>
      </AssemblyPart>

      {/* ---------------- Pare-brise ---------------- */}
      <AssemblyPart id="windscreen" store={store} position={[0.6, 1.24, 0]}>
        <mesh geometry={geometries.windscreen} material={materials.glass} />
      </AssemblyPart>

      {/* ---------------- Panneaux latéraux ---------------- */}
      <AssemblyPart id="rightBodyPanel" store={store}>
        <mesh geometry={geometries.panelRight} material={materials.body} />
        <mesh position={[-0.55, 0.712, 0.224]} rotation={[0, 0, 0.08]} material={materials.decal}>
          <planeGeometry args={[0.4, 0.125]} />
        </mesh>
        <RoundedBox
          args={[0.16, 0.05, 0.02]}
          radius={0.01}
          smoothness={2}
          position={[-0.22, 0.6, 0.208]}
          rotation={[0, 0, -0.25]}
          material={materials.plastic}
        />
      </AssemblyPart>

      <AssemblyPart id="leftBodyPanel" store={store}>
        <mesh geometry={geometries.panelLeft} material={materials.body} />
        <mesh position={[-0.55, 0.712, -0.224]} rotation={[0, Math.PI, -0.08]} material={materials.decal}>
          <planeGeometry args={[0.4, 0.125]} />
        </mesh>
        <RoundedBox
          args={[0.16, 0.05, 0.02]}
          radius={0.01}
          smoothness={2}
          position={[-0.22, 0.6, -0.208]}
          rotation={[0, 0, -0.25]}
          material={materials.plastic}
        />
      </AssemblyPart>

      {/* ---------------- Carrosserie avant ---------------- */}
      <AssemblyPart id="frontBodywork" store={store}>
        <mesh geometry={geometries.cowl} material={materials.body} />
        {[-0.205, 0.205].map((z) => (
          <RoundedBox
            key={z}
            args={[0.26, 0.3, 0.04]}
            radius={0.03}
            smoothness={3}
            position={[0.68, 0.8, z]}
            rotation={[0, 0, -0.22]}
            material={materials.bodyMatte}
          />
        ))}
        <RoundedBox
          args={[0.3, 0.05, 0.26]}
          radius={0.02}
          smoothness={3}
          position={[0.86, 0.6, 0]}
          rotation={[0, 0, -0.32]}
          material={materials.bodyMatte}
        />
        <RoundedBox
          args={[0.05, 0.32, 0.3]}
          radius={0.02}
          smoothness={3}
          position={[0.915, 0.79, 0]}
          rotation={[0, 0, -0.12]}
          material={materials.plastic}
        />
      </AssemblyPart>

      {/* ---------------- Plancher ---------------- */}
      <AssemblyPart id="floorboard" store={store}>
        <RoundedBox
          args={[0.64, 0.055, 0.34]}
          radius={0.02}
          smoothness={3}
          position={[0.12, 0.325, 0]}
          material={materials.plastic}
        />
        {[-0.1, 0, 0.1, 0.2, 0.3].map((x) => (
          <mesh key={x} position={[x, 0.356, 0]} material={materials.bodyMatte}>
            <boxGeometry args={[0.035, 0.012, 0.3]} />
          </mesh>
        ))}
        {[-0.178, 0.178].map((z) => (
          <RoundedBox
            key={z}
            args={[0.5, 0.09, 0.022]}
            radius={0.01}
            smoothness={2}
            position={[0.1, 0.37, z]}
            material={materials.bodyMatte}
          />
        ))}
        <RoundedBox
          args={[0.3, 0.26, 0.26]}
          radius={0.05}
          smoothness={3}
          position={[0.33, 0.47, 0]}
          rotation={[0, 0, 0.35]}
          material={materials.bodyMatte}
        />
      </AssemblyPart>

      {/* ---------------- Selle ---------------- */}
      <AssemblyPart id="seat" store={store} position={[-0.3, 0.86, 0]}>
        <RoundedBox
          args={[0.6, 0.085, 0.3]}
          radius={0.04}
          smoothness={4}
          position={[0.06, -0.01, 0]}
          rotation={[0, 0, 0.04]}
          material={materials.seat}
        />
        <RoundedBox
          args={[0.38, 0.075, 0.27]}
          radius={0.035}
          smoothness={4}
          position={[-0.43, 0.055, 0]}
          rotation={[0, 0, 0.1]}
          material={materials.seat}
        />
        {[-0.137, 0.137].map((z) => (
          <mesh key={z} position={[-0.4, 0.045, z]} rotation={[0, 0, 0.1]} material={materials.red}>
            <boxGeometry args={[0.3, 0.012, 0.008]} />
          </mesh>
        ))}
        <RoundedBox
          args={[0.05, 0.075, 0.24]}
          radius={0.02}
          smoothness={3}
          position={[-0.66, 0.12, 0]}
          material={materials.plastic}
        />
      </AssemblyPart>

      {/* ---------------- Porte-bagages arrière ---------------- */}
      <AssemblyPart id="rearLuggageRack" store={store} position={[-0.86, 0.95, 0]}>
        <RoundedBox
          args={[0.4, 0.028, 0.3]}
          radius={0.02}
          smoothness={3}
          position={[-0.04, 0.04, 0]}
          material={materials.metalDark}
        />
        {[-0.145, 0.145].map((z) => (
          <mesh key={z} position={[-0.06, 0.075, z]} rotation={[0, 0, Math.PI / 2]} material={materials.steel}>
            <cylinderGeometry args={[0.012, 0.012, 0.52, 12]} />
          </mesh>
        ))}
        {[-0.26, 0.14].map((x) => (
          <mesh key={x} position={[x, 0.075, 0]} rotation={[Math.PI / 2, 0, 0]} material={materials.steel}>
            <cylinderGeometry args={[0.012, 0.012, 0.29, 12]} />
          </mesh>
        ))}
        {[-0.13, 0.13].map((z) => (
          <mesh
            key={z}
            position={[-0.08, -0.045, z]}
            rotation={[0, 0, 0.25]}
            material={materials.metalDark}
          >
            <cylinderGeometry args={[0.012, 0.012, 0.18, 12]} />
          </mesh>
        ))}
      </AssemblyPart>

      {/* ---------------- Phare central ---------------- */}
      <AssemblyPart id="centralHeadlight" store={store} position={[0.955, 0.775, 0]}>
        <RoundedBox
          args={[0.05, 0.115, 0.19]}
          radius={0.022}
          smoothness={3}
          material={materials.plastic}
        />
        <mesh position={[0.03, 0, 0]} scale={[0.02, 0.05, 0.075]} material={materials.headlight}>
          <sphereGeometry args={[1, 24, 16]} />
        </mesh>
      </AssemblyPart>

      {/* ---------------- Éclairage LED en X ---------------- */}
      <AssemblyPart id="xLedLighting" store={store} position={[0.965, 0.845, 0]}>
        <mesh rotation={[0.62, 0, 0]} material={materials.xLed}>
          <boxGeometry args={[0.016, 0.03, 0.38]} />
        </mesh>
        <mesh rotation={[-0.62, 0, 0]} material={materials.xLed}>
          <boxGeometry args={[0.016, 0.03, 0.38]} />
        </mesh>
        {[-0.15, 0.15].map((z) => (
          <mesh
            key={`top-${z}`}
            position={[0, 0.085, z]}
            rotation={[z > 0 ? -0.35 : 0.35, 0, 0]}
            material={materials.xLed}
          >
            <boxGeometry args={[0.016, 0.028, 0.2]} />
          </mesh>
        ))}
        {[-0.11, 0.11].map((z) => (
          <mesh
            key={`bottom-${z}`}
            position={[0, -0.085, z]}
            rotation={[z > 0 ? -0.25 : 0.25, 0, 0]}
            material={materials.xLed}
          >
            <boxGeometry args={[0.016, 0.024, 0.13]} />
          </mesh>
        ))}
      </AssemblyPart>

      {/* ---------------- Feux auxiliaires ---------------- */}
      <AssemblyPart id="auxiliaryLights" store={store} position={[0.945, 0.66, 0]}>
        {[-0.15, 0.15].map((z) => (
          <group key={z} position={[0, 0, z]}>
            <mesh rotation={[0, 0, Math.PI / 2]} material={materials.plastic}>
              <cylinderGeometry args={[0.046, 0.052, 0.06, 24]} />
            </mesh>
            <mesh position={[0.034, 0, 0]} scale={[0.014, 0.032, 0.032]} material={materials.aux}>
              <sphereGeometry args={[1, 20, 14]} />
            </mesh>
          </group>
        ))}
      </AssemblyPart>

      {/* ---------------- Éclairage arrière ---------------- */}
      <AssemblyPart id="rearLighting" store={store} position={[-0.985, 0.77, 0]}>
        <RoundedBox
          args={[0.03, 0.05, 0.32]}
          radius={0.012}
          smoothness={3}
          material={materials.tail}
        />
        {[-0.15, 0.15].map((z) => (
          <mesh
            key={z}
            position={[-0.015, -0.055, z]}
            rotation={[z > 0 ? 0.4 : -0.4, 0, 0]}
            material={materials.tail}
          >
            <boxGeometry args={[0.02, 0.028, 0.16]} />
          </mesh>
        ))}
      </AssemblyPart>

      {/* ---------------- Sources lumineuses d'appoint ---------------- */}
      <pointLight ref={headLightRef} position={[1.5, 0.8, 0]} color="#fff0d8" intensity={0} distance={6} decay={2} />
      <pointLight ref={auxLeftRef} position={[1.3, 0.65, -0.2]} color="#ffe6bd" intensity={0} distance={4} decay={2} />
      <pointLight ref={auxRightRef} position={[1.3, 0.65, 0.2]} color="#ffe6bd" intensity={0} distance={4} decay={2} />
      <pointLight ref={tailLightRef} position={[-1.25, 0.78, 0]} color="#ff2418" intensity={0} distance={4} decay={2} />
    </group>
  );
}
