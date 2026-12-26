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
 * Ce scooter procédural (primitives + profils extrudés) reprend les grands
 * traits de la BMA Fighter 125 (face avant à signature LED en X, pare-brise
 * haut fumé, tabliers olive, pneus crampons, éclairage) à partir des
 * photographies de référence. Il sert à valider l'architecture d'assemblage,
 * la caméra, les lumières et les annotations ; il ne remplace pas un GLB
 * officiel et n'est jamais affiché en mode production
 * (`NEXT_PUBLIC_3D_MODE=photo` par défaut).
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
  [0.50, 1.03],
  [0.76, 1.0],
  [0.95, 0.88],
  [0.985, 0.74],
  [0.9, 0.6],
  [0.72, 0.55],
  [0.56, 0.62],
  [0.49, 0.82],
];

/** Profil des tabliers avant olive (plan XY, extrudé sur Z). */
const APRON_PROFILE: Point2[] = [
  [0.34, 0.78],
  [0.55, 0.79],
  [0.665, 0.67],
  [0.645, 0.5],
  [0.5, 0.43],
  [0.36, 0.46],
  [0.3, 0.58],
];

/** Profil du panneau latéral arrière (plan XY, extrudé sur Z). */
const PANEL_PROFILE: Point2[] = [
  [-0.06, 0.7],
  [-0.3, 0.8],
  [-0.58, 0.88],
  [-0.86, 0.84],
  [-0.97, 0.74],
  [-0.92, 0.62],
  [-0.72, 0.52],
  [-0.42, 0.49],
  [-0.2, 0.55],
  [-0.08, 0.6],
];

/** Pare-brise haut fumé : profil de côté (plan XY) extrudé sur la largeur Z. */
function makeWindscreenGeometry(): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0.1, -0.16);
  shape.lineTo(0.12, 0.02);
  shape.quadraticCurveTo(0.1, 0.14, 0.04, 0.24);
  shape.quadraticCurveTo(-0.01, 0.32, -0.045, 0.34);
  shape.quadraticCurveTo(-0.1, 0.28, -0.12, 0.1);
  shape.lineTo(-0.12, -0.16);
  shape.closePath();
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: 0.43,
    bevelEnabled: true,
    bevelThickness: 0.006,
    bevelSize: 0.006,
    bevelSegments: 2,
    curveSegments: 18,
  });
  geometry.translate(0, 0, -0.215);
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

/** Grand lettrage « FIGHTER » blanc cassé à liseré vert anis (panneaux latéraux). */
function makeFighterDecalTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 300;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.clearRect(0, 0, 1024, 300);
    ctx.save();
    ctx.transform(1, 0, -0.2, 1, 60, 0);
    // Hachures anis à gauche du lettrage.
    ctx.fillStyle = "#d7ff37";
    for (let i = 0; i < 5; i += 1) {
      ctx.beginPath();
      ctx.moveTo(10 + i * 26, 226);
      ctx.lineTo(34 + i * 26, 96);
      ctx.lineTo(48 + i * 26, 96);
      ctx.lineTo(24 + i * 26, 226);
      ctx.closePath();
      ctx.fill();
    }
    const label = "FIGHTER";
    ctx.font = "italic 900 150px Arial, sans-serif";
    ctx.lineJoin = "round";
    ctx.strokeStyle = "#d7ff37";
    ctx.lineWidth = 16;
    ctx.strokeText(label, 158, 206);
    ctx.strokeStyle = "#0a0b0c";
    ctx.lineWidth = 6;
    ctx.strokeText(label, 158, 206);
    ctx.fillStyle = "#f2f5ee";
    ctx.fillText(label, 158, 206);
    // Accent rouge signature.
    ctx.fillStyle = "#e10600";
    ctx.fillRect(160, 232, 186, 10);
    ctx.restore();
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

/** Petit badge « BMA » blanc (haut des tabliers olive). */
function makeBmaBadgeTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 320;
  canvas.height = 112;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.clearRect(0, 0, 320, 112);
    ctx.fillStyle = "#f2f4f2";
    ctx.font = "900 86px Arial, sans-serif";
    ctx.fillText("BMA", 12, 86);
    ctx.fillStyle = "#e10600";
    ctx.fillRect(14, 96, 120, 8);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

/** Décalque vertical « DISCOVER » précédé d'un damier (bas des tabliers olive). */
function makeDiscoverTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 160;
  canvas.height = 480;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.clearRect(0, 0, 160, 480);
    // Damier 2 × 7 cases.
    for (let row = 0; row < 7; row += 1) {
      for (let col = 0; col < 2; col += 1) {
        if ((row + col) % 2 === 0) {
          ctx.fillStyle = "#eef1ea";
          ctx.fillRect(8 + col * 28, 20 + row * 28, 26, 26);
        }
      }
    }
    ctx.save();
    ctx.translate(112, 462);
    ctx.rotate(-Math.PI / 2);
    ctx.fillStyle = "#eef1ea";
    ctx.font = "900 58px Arial, sans-serif";
    ctx.fillText("DISCOVER", 0, 0);
    ctx.restore();
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

// ---------------------------------------------------------------------------
// Matériaux
// ---------------------------------------------------------------------------

function createMaterials(textures: {
  screen: THREE.Texture;
  fighter: THREE.Texture;
  bma: THREE.Texture;
  discover: THREE.Texture;
}) {
  const standard = (params: THREE.MeshStandardMaterialParameters) =>
    new THREE.MeshStandardMaterial(params);
  const decal = (map: THREE.Texture) =>
    new THREE.MeshBasicMaterial({
      map,
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      side: THREE.DoubleSide,
      toneMapped: false,
    });
  return {
    body: new THREE.MeshPhysicalMaterial({
      color: "#1a1d21",
      metalness: 0.5,
      roughness: 0.32,
      clearcoat: 0.85,
      clearcoatRoughness: 0.16,
    }),
    bodyMatte: standard({ color: "#1d2024", metalness: 0.22, roughness: 0.58 }),
    olive: standard({ color: "#53563f", metalness: 0.18, roughness: 0.66 }),
    oliveDark: standard({ color: "#3c3f2e", metalness: 0.16, roughness: 0.72 }),
    plastic: standard({ color: "#0d0e10", metalness: 0.1, roughness: 0.74 }),
    rubber: standard({ color: "#0a0a0b", metalness: 0.0, roughness: 0.95 }),
    seat: standard({ color: "#0c0c0e", metalness: 0.05, roughness: 0.9 }),
    metalDark: standard({ color: "#2a2e34", metalness: 0.85, roughness: 0.34 }),
    metal: standard({ color: "#9ba2aa", metalness: 0.95, roughness: 0.22 }),
    steel: standard({ color: "#4a5058", metalness: 0.9, roughness: 0.32 }),
    trim: standard({ color: "#5b5f66", metalness: 0.55, roughness: 0.45 }),
    red: standard({ color: "#c20500", metalness: 0.3, roughness: 0.4 }),
    amber: standard({
      color: "#a34a0c",
      emissive: new THREE.Color("#ff8a1e"),
      emissiveIntensity: 0.25,
      metalness: 0.1,
      roughness: 0.4,
    }),
    tyre: standard({ color: "#08080a", metalness: 0.0, roughness: 0.96 }),
    alloy: standard({ color: "#15171b", metalness: 0.85, roughness: 0.3 }),
    glass: new THREE.MeshPhysicalMaterial({
      color: "#0b0d10",
      metalness: 0.0,
      roughness: 0.08,
      transparent: true,
      opacity: 0.82,
      clearcoat: 1,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
    screen: standard({
      color: "#0a0f16",
      map: textures.screen,
      emissive: new THREE.Color("#bfe4ff"),
      emissiveMap: textures.screen,
      emissiveIntensity: 0.2,
      roughness: 0.25,
      metalness: 0.3,
    }),
    decalFighter: decal(textures.fighter),
    decalBma: decal(textures.bma),
    decalDiscover: decal(textures.discover),
    xLed: standard({
      color: "#aebfd8",
      emissive: new THREE.Color("#e4f0ff"),
      emissiveIntensity: 0.06,
      roughness: 0.25,
      metalness: 0.15,
      toneMapped: false,
    }),
    headlight: standard({
      color: "#a6a9a4",
      emissive: new THREE.Color("#fff4de"),
      emissiveIntensity: 0.05,
      roughness: 0.18,
      metalness: 0.1,
      toneMapped: false,
    }),
    aux: standard({
      color: "#8f8d85",
      emissive: new THREE.Color("#ffe9c4"),
      emissiveIntensity: 0.05,
      roughness: 0.22,
      metalness: 0.1,
      toneMapped: false,
    }),
    indicator: standard({
      color: "#cfd6de",
      emissive: new THREE.Color("#f2f7ff"),
      emissiveIntensity: 0.08,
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
  const tube = wide ? 0.088 : 0.074;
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
          position={[Math.cos(angle) * 0.29, Math.sin(angle) * 0.29, 0]}
          rotation={[0, 0, angle]}
        >
          <boxGeometry args={[0.044, 0.058, wide ? 0.195 : 0.172]} />
        </mesh>
      ))}
      {/* Jante et bâtons */}
      <mesh material={materials.alloy}>
        <torusGeometry args={[0.168, 0.022, 12, 44]} />
      </mesh>
      <mesh material={materials.alloy} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.045, 0.045, 0.1, 24]} />
      </mesh>
      {spokes.map((angle, index) => (
        <mesh key={index} material={materials.alloy} rotation={[0, 0, angle]}>
          <boxGeometry args={[0.33, 0.032, 0.042]} />
        </mesh>
      ))}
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

  const textures = useMemo(
    () => ({
      screen: makeScreenTexture(),
      fighter: makeFighterDecalTexture(),
      bma: makeBmaBadgeTexture(),
      discover: makeDiscoverTexture(),
    }),
    [],
  );
  const materials = useMemo(() => createMaterials(textures), [textures]);
  const geometries = useMemo(
    () => ({
      cowl: extrudeProfile(COWL_PROFILE, 0.4, -0.2, 0.022),
      apronRight: extrudeProfile(APRON_PROFILE, 0.06, 0.175, 0.014),
      apronLeft: extrudeProfile(APRON_PROFILE, 0.06, -0.235, 0.014),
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
    const excluded = new Set<THREE.Material>([
      materials.glass,
      materials.decalFighter,
      materials.decalBma,
      materials.decalDiscover,
      materials.screen,
    ]);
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
      Object.values(textures).forEach((texture) => texture.dispose());
    },
    [geometries, materials, textures],
  );

  // Niveaux d'allumage : phares, signature en X, clignotants, écran.
  /* eslint-disable react-hooks/immutability -- Les matériaux Three.js sont mutants par nature : leurs intensités émissives sont mises à jour dans la boucle de rendu. */
  useFrame(() => {
    const light = getLightLevel(store.progress);
    const screen = getScreenLevel(store.progress);
    materials.xLed.emissiveIntensity = 0.06 + 4.2 * light;
    materials.headlight.emissiveIntensity = 0.05 + 4.4 * light;
    materials.aux.emissiveIntensity = 0.05 + 4.0 * light;
    materials.indicator.emissiveIntensity = 0.08 + 2.2 * light;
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
        <mesh position={[0.555, 0.86, 0]} rotation={[0, 0, 0.36]} material={materials.metalDark}>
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
        {/* Béquille centrale */}
        {[-0.115, 0.115].map((z) => (
          <mesh
            key={`stand-${z}`}
            position={[0.02, 0.19, z]}
            rotation={[0, 0, -0.3]}
            material={materials.metalDark}
          >
            <cylinderGeometry args={[0.016, 0.016, 0.34, 12]} />
          </mesh>
        ))}
        <mesh position={[0.07, 0.03, 0]} rotation={[Math.PI / 2, 0, 0]} material={materials.metalDark}>
          <cylinderGeometry args={[0.014, 0.014, 0.26, 12]} />
        </mesh>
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
          <cylinderGeometry args={[0.135, 0.155, 0.09, 24]} />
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
        <mesh position={[-0.1, 0, 0]} rotation={[0, 0, Math.PI / 2 - 0.1]} material={materials.bodyMatte}>
          <cylinderGeometry args={[0.075, 0.086, 0.46, 28]} />
        </mesh>
        <mesh position={[0.16, 0, 0]} rotation={[0, 0, -Math.PI / 2]} material={materials.bodyMatte}>
          <coneGeometry args={[0.09, 0.16, 24]} />
        </mesh>
        <mesh position={[0.255, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={materials.metal}>
          <cylinderGeometry args={[0.052, 0.06, 0.03, 24]} />
        </mesh>
        <mesh position={[-0.36, 0, 0]} rotation={[0, 0, Math.PI / 2 - 0.1]} material={materials.metalDark}>
          <cylinderGeometry args={[0.03, 0.036, 0.08, 20]} />
        </mesh>
        <RoundedBox
          args={[0.3, 0.04, 0.045]}
          radius={0.013}
          smoothness={2}
          position={[-0.1, 0.08, 0.005]}
          rotation={[0, 0, -0.1]}
          material={materials.steel}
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
            {/* Tube plongeur noir */}
            <mesh position={[0.0, 0.08, z]} rotation={[0, 0, 0.36]} material={materials.metalDark}>
              <cylinderGeometry args={[0.022, 0.022, 0.4, 18]} />
            </mesh>
            {/* Soufflets caoutchouc */}
            {[0, 1, 2, 3, 4].map((index) => (
              <mesh
                key={`gaiter-${index}`}
                position={[-0.035 + index * 0.0135, -0.02 - index * 0.037, z]}
                rotation={[0, 0, 0.36]}
                material={materials.rubber}
              >
                <cylinderGeometry args={[0.037, 0.039, 0.028, 18]} />
              </mesh>
            ))}
            {/* Fourreau inférieur */}
            <mesh position={[0.105, -0.28, z]} rotation={[0, 0, 0.36]} material={materials.metalDark}>
              <cylinderGeometry args={[0.034, 0.038, 0.3, 18]} />
            </mesh>
            {/* Réflecteur latéral ambre */}
            <mesh
              position={[0.09, -0.16, z + Math.sign(z) * 0.036]}
              rotation={[0, 0, 0.36]}
              material={materials.amber}
            >
              <boxGeometry args={[0.018, 0.055, 0.012]} />
            </mesh>
          </group>
        ))}
        <RoundedBox
          args={[0.12, 0.05, 0.27]}
          radius={0.02}
          smoothness={3}
          position={[-0.04, 0.28, 0]}
          rotation={[0, 0, 0.36]}
          material={materials.metalDark}
        />
        <RoundedBox
          args={[0.11, 0.04, 0.27]}
          radius={0.02}
          smoothness={3}
          position={[-0.005, 0.18, 0]}
          rotation={[0, 0, 0.36]}
          material={materials.metalDark}
        />
      </AssemblyPart>

      {/* ---------------- Suspension arrière (deux amortisseurs) ---------------- */}
      <AssemblyPart id="rearSuspension" store={store} position={[-0.47, 0.46, 0]}>
        {[-0.118, 0.118].map((z) => (
          <group key={z} position={[0, 0, z]}>
            <mesh rotation={[0, 0, -0.52]} material={materials.metal}>
              <cylinderGeometry args={[0.02, 0.02, 0.38, 16]} />
            </mesh>
            <mesh rotation={[0, 0, -0.52]} material={materials.plastic}>
              <cylinderGeometry args={[0.046, 0.046, 0.2, 20]} />
            </mesh>
            {[-0.075, -0.045, -0.015, 0.015, 0.045, 0.075].map((offset) => (
              <mesh
                key={offset}
                position={[offset * 0.5, -offset * 0.86, 0]}
                rotation={[0, 0, -0.52]}
                material={materials.metalDark}
              >
                <cylinderGeometry args={[0.052, 0.052, 0.012, 20]} />
              </mesh>
            ))}
            <mesh rotation={[0, 0, -0.52]} material={materials.metalDark}>
              <cylinderGeometry args={[0.056, 0.056, 0.03, 20]} />
            </mesh>
          </group>
        ))}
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
        <mesh position={[0, -0.2, 0]} rotation={[0, 0, 0.65]} material={materials.bodyMatte}>
          <torusGeometry args={[0.33, 0.04, 10, 32, 2.1]} />
        </mesh>
        <RoundedBox
          args={[0.2, 0.035, 0.21]}
          radius={0.016}
          smoothness={3}
          position={[0.27, -0.06, 0]}
          rotation={[0, 0, 0.42]}
          material={materials.bodyMatte}
        />
        {[-0.105, 0.105].map((z) => (
          <RoundedBox
            key={z}
            args={[0.24, 0.06, 0.026]}
            radius={0.012}
            smoothness={2}
            position={[0.1, -0.045, z]}
            rotation={[0, 0, 0.24]}
            material={materials.bodyMatte}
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

      {/* ---------------- Guidon, rétroviseurs et protège-mains ---------------- */}
      <AssemblyPart id="handlebar" store={store} position={[0.43, 1.0, 0]}>
        <mesh rotation={[Math.PI / 2, 0, 0]} material={materials.metalDark}>
          <cylinderGeometry args={[0.016, 0.016, 0.68, 16]} />
        </mesh>
        {[-0.3, 0.3].map((z) => (
          <mesh key={z} position={[0, 0, z]} rotation={[Math.PI / 2, 0, 0]} material={materials.rubber}>
            <cylinderGeometry args={[0.027, 0.027, 0.13, 18]} />
          </mesh>
        ))}
        {[-0.25, 0.25].map((z) => {
          const side = Math.sign(z);
          return (
            <group key={z}>
              {/* Levier de frein */}
              <mesh
                position={[0.05, 0.005, z]}
                rotation={[0, 0.2 * side, 0]}
                material={materials.metal}
              >
                <boxGeometry args={[0.018, 0.02, 0.15]} />
              </mesh>
              {/* Protège-main */}
              <RoundedBox
                args={[0.1, 0.024, 0.11]}
                radius={0.012}
                smoothness={2}
                position={[0.035, 0.045, z + side * 0.01]}
                rotation={[side * 0.18, 0, -0.18]}
                material={materials.plastic}
              />
              {/* Clignotant intégré */}
              <RoundedBox
                args={[0.024, 0.012, 0.075]}
                radius={0.005}
                smoothness={2}
                position={[0.085, 0.022, z + side * 0.015]}
                rotation={[0, 0, -0.18]}
                material={materials.indicator}
              />
              {/* Tige de rétroviseur */}
              <mesh
                position={[-0.01, 0.115, z + side * 0.035]}
                rotation={[side * 0.35, 0, 0.22]}
                material={materials.plastic}
              >
                <cylinderGeometry args={[0.009, 0.011, 0.22, 12]} />
              </mesh>
              {/* Coque de rétroviseur angulaire */}
              <RoundedBox
                args={[0.05, 0.085, 0.165]}
                radius={0.022}
                smoothness={3}
                position={[-0.045, 0.235, z + side * 0.08]}
                rotation={[side * 0.28, side * -0.12, 0.12]}
                material={materials.plastic}
              />
            </group>
          );
        })}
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
        <group position={[0, 0.035, 0]} rotation={[0, 0, 0.42]}>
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

      {/* ---------------- Pare-brise haut fumé ---------------- */}
      <AssemblyPart id="windscreen" store={store} position={[0.635, 1.24, 0]}>
        <mesh geometry={geometries.windscreen} material={materials.glass} />
        {/* Déflecteurs gris en bas du pare-brise */}
        {[-0.075, 0.075].map((z) => (
          <RoundedBox
            key={z}
            args={[0.02, 0.09, 0.045]}
            radius={0.008}
            smoothness={2}
            position={[0.085, -0.09, z]}
            rotation={[z > 0 ? -0.28 : 0.28, 0, 0.26]}
            material={materials.trim}
          />
        ))}
      </AssemblyPart>

      {/* ---------------- Panneaux latéraux arrière ---------------- */}
      <AssemblyPart id="rightBodyPanel" store={store}>
        <mesh geometry={geometries.panelRight} material={materials.bodyMatte} />
        <mesh position={[-0.52, 0.715, 0.223]} rotation={[0, 0, -0.1]} material={materials.decalFighter}>
          <planeGeometry args={[0.47, 0.14]} />
        </mesh>
        <RoundedBox
          args={[0.16, 0.05, 0.02]}
          radius={0.01}
          smoothness={2}
          position={[-0.22, 0.6, 0.208]}
          rotation={[0, 0, -0.25]}
          material={materials.plastic}
        />
        <RoundedBox
          args={[0.3, 0.028, 0.014]}
          radius={0.008}
          smoothness={2}
          position={[-0.46, 0.56, 0.212]}
          rotation={[0, 0, 0.16]}
          material={materials.oliveDark}
        />
      </AssemblyPart>

      <AssemblyPart id="leftBodyPanel" store={store}>
        <mesh geometry={geometries.panelLeft} material={materials.bodyMatte} />
        <mesh position={[-0.52, 0.715, -0.223]} rotation={[0, Math.PI, 0.1]} material={materials.decalFighter}>
          <planeGeometry args={[0.47, 0.14]} />
        </mesh>
        <RoundedBox
          args={[0.16, 0.05, 0.02]}
          radius={0.01}
          smoothness={2}
          position={[-0.22, 0.6, -0.208]}
          rotation={[0, 0, -0.25]}
          material={materials.plastic}
        />
        <RoundedBox
          args={[0.3, 0.028, 0.014]}
          radius={0.008}
          smoothness={2}
          position={[-0.46, 0.56, -0.212]}
          rotation={[0, 0, 0.16]}
          material={materials.oliveDark}
        />
      </AssemblyPart>

      {/* ---------------- Carrosserie avant & tabliers olive ---------------- */}
      <AssemblyPart id="frontBodywork" store={store}>
        <mesh geometry={geometries.cowl} material={materials.body} />

        {/* Tabliers latéraux olive */}
        <mesh geometry={geometries.apronRight} material={materials.olive} />
        <mesh geometry={geometries.apronLeft} material={materials.olive} />

        {/* Badge BMA et décalque DISCOVER sur les tabliers */}
        <mesh position={[0.5, 0.72, 0.2365]} material={materials.decalBma}>
          <planeGeometry args={[0.1, 0.036]} />
        </mesh>
        <mesh position={[0.5, 0.72, -0.2365]} rotation={[0, Math.PI, 0]} material={materials.decalBma}>
          <planeGeometry args={[0.1, 0.036]} />
        </mesh>
        <mesh position={[0.455, 0.53, 0.2365]} material={materials.decalDiscover}>
          <planeGeometry args={[0.06, 0.18]} />
        </mesh>
        <mesh position={[0.455, 0.53, -0.2365]} rotation={[0, Math.PI, 0]} material={materials.decalDiscover}>
          <planeGeometry args={[0.06, 0.18]} />
        </mesh>

        {/* Lettrage FIGHTER sur les flancs de la tête de fourche */}
        <mesh position={[0.72, 0.84, 0.2235]} rotation={[0, 0, 0.16]} material={materials.decalFighter}>
          <planeGeometry args={[0.25, 0.072]} />
        </mesh>
        <mesh position={[0.72, 0.84, -0.2235]} rotation={[0, Math.PI, -0.16]} material={materials.decalFighter}>
          <planeGeometry args={[0.25, 0.072]} />
        </mesh>

        {/* Bec central et liserés olive sous le feu */}
        <RoundedBox
          args={[0.3, 0.05, 0.26]}
          radius={0.02}
          smoothness={3}
          position={[0.86, 0.59, 0]}
          rotation={[0, 0, -0.32]}
          material={materials.bodyMatte}
        />
        {[-0.105, 0.105].map((z) => (
          <RoundedBox
            key={z}
            args={[0.09, 0.026, 0.13]}
            radius={0.01}
            smoothness={2}
            position={[0.915, 0.605, z]}
            rotation={[0, 0, -0.32]}
            material={materials.olive}
          />
        ))}
        <RoundedBox
          args={[0.05, 0.32, 0.3]}
          radius={0.02}
          smoothness={3}
          position={[0.93, 0.79, 0]}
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
            args={[0.5, 0.05, 0.022]}
            radius={0.01}
            smoothness={2}
            position={[0.1, 0.365, z]}
            material={materials.oliveDark}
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

      {/* ---------------- Selle biplace étagée ---------------- */}
      <AssemblyPart id="seat" store={store} position={[-0.3, 0.86, 0]}>
        <RoundedBox
          args={[0.5, 0.08, 0.3]}
          radius={0.045}
          smoothness={4}
          position={[0.42, -0.02, 0]}
          rotation={[0, 0, 0.03]}
          material={materials.seat}
        />
        <RoundedBox
          args={[0.44, 0.09, 0.29]}
          radius={0.045}
          smoothness={4}
          position={[-0.1, 0.085, 0]}
          rotation={[0, 0, 0.09]}
          material={materials.seat}
        />
        <RoundedBox
          args={[0.16, 0.075, 0.26]}
          radius={0.035}
          smoothness={3}
          position={[0.16, 0.025, 0]}
          rotation={[0, 0, -0.35]}
          material={materials.seat}
        />
        {[-0.14, 0.14].map((z) => (
          <mesh key={z} position={[-0.1, 0.045, z]} rotation={[0, 0, 0.09]} material={materials.plastic}>
            <boxGeometry args={[0.36, 0.008, 0.006]} />
          </mesh>
        ))}
        {/* Dossier arrière */}
        <RoundedBox
          args={[0.06, 0.14, 0.22]}
          radius={0.03}
          smoothness={4}
          position={[-0.37, 0.16, 0]}
          rotation={[0, 0, 0.12]}
          material={materials.seat}
        />
        <RoundedBox
          args={[0.05, 0.075, 0.24]}
          radius={0.02}
          smoothness={3}
          position={[-0.44, 0.1, 0]}
          material={materials.plastic}
        />
      </AssemblyPart>

      {/* ---------------- Porte-bagages arrière ---------------- */}
      <AssemblyPart id="rearLuggageRack" store={store} position={[-0.86, 0.95, 0]}>
        <RoundedBox
          args={[0.34, 0.026, 0.28]}
          radius={0.02}
          smoothness={3}
          position={[-0.02, 0.04, 0]}
          material={materials.metalDark}
        />
        {[-0.14, 0.14].map((z) => (
          <mesh key={z} position={[-0.04, 0.075, z]} rotation={[0, 0, Math.PI / 2]} material={materials.metalDark}>
            <cylinderGeometry args={[0.013, 0.013, 0.46, 12]} />
          </mesh>
        ))}
        {[-0.24, 0.1].map((x) => (
          <mesh key={x} position={[x, 0.075, 0]} rotation={[Math.PI / 2, 0, 0]} material={materials.metalDark}>
            <cylinderGeometry args={[0.012, 0.012, 0.28, 12]} />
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
      <AssemblyPart id="centralHeadlight" store={store} position={[0.955, 0.855, 0]}>
        {/* Masque noir de la face avant */}
        <RoundedBox
          args={[0.05, 0.25, 0.37]}
          radius={0.035}
          smoothness={3}
          position={[-0.005, 0, 0]}
          material={materials.bodyMatte}
        />
        {/* Optique centrale octogonale */}
        <mesh position={[0.025, 0, 0]} rotation={[0, Math.PI / 2, Math.PI / 8]} material={materials.metalDark}>
          <cylinderGeometry args={[0.068, 0.068, 0.055, 8]} />
        </mesh>
        <mesh position={[0.055, 0, 0]} rotation={[0, Math.PI / 2, 0]} material={materials.headlight}>
          <circleGeometry args={[0.05, 24]} />
        </mesh>
        <mesh position={[0.06, 0, 0]} scale={[0.012, 0.03, 0.03]} material={materials.headlight}>
          <sphereGeometry args={[1, 20, 14]} />
        </mesh>
      </AssemblyPart>

      {/* ---------------- Signature LED en X ---------------- */}
      <AssemblyPart id="xLedLighting" store={store} position={[0.985, 0.86, 0]}>
        {/* Barres supérieures (plus longues) */}
        {[-0.095, 0.095].map((z) => (
          <mesh
            key={`top-${z}`}
            position={[0.004, 0.06, z]}
            rotation={[-Math.sign(z) * 0.34, 0, 0]}
            material={materials.xLed}
          >
            <boxGeometry args={[0.018, 0.032, 0.145]} />
          </mesh>
        ))}
        {/* Barres inférieures (plus courtes) */}
        {[-0.085, 0.085].map((z) => (
          <mesh
            key={`bottom-${z}`}
            position={[0.004, -0.062, z]}
            rotation={[Math.sign(z) * 0.46, 0, 0]}
            material={materials.xLed}
          >
            <boxGeometry args={[0.018, 0.028, 0.11]} />
          </mesh>
        ))}
        {/* Liserés LED horizontaux supérieurs */}
        {[-0.09, 0.09].map((z) => (
          <mesh
            key={`brow-${z}`}
            position={[0.006, 0.105, z]}
            rotation={[Math.sign(z) * 0.12, 0, 0]}
            material={materials.xLed}
          >
            <boxGeometry args={[0.014, 0.014, 0.08]} />
          </mesh>
        ))}
      </AssemblyPart>

      {/* ---------------- Feux auxiliaires (deux optiques par bloc) ---------------- */}
      <AssemblyPart id="auxiliaryLights" store={store} position={[0.93, 0.635, 0]}>
        {[-0.175, 0.175].map((z) => (
          <group key={z} position={[0, 0, z]}>
            <RoundedBox
              args={[0.06, 0.095, 0.135]}
              radius={0.018}
              smoothness={3}
              material={materials.plastic}
            />
            {[-0.032, 0.032].map((lensZ) => (
              <group key={lensZ} position={[0.032, -0.004, lensZ]}>
                <mesh rotation={[0, Math.PI / 2, 0]} material={materials.metalDark}>
                  <cylinderGeometry args={[0.031, 0.034, 0.014, 20]} />
                </mesh>
                <mesh position={[0.008, 0, 0]} rotation={[0, Math.PI / 2, 0]} material={materials.aux}>
                  <circleGeometry args={[0.025, 20]} />
                </mesh>
              </group>
            ))}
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
      <pointLight ref={headLightRef} position={[1.5, 0.86, 0]} color="#fff0d8" intensity={0} distance={6} decay={2} />
      <pointLight ref={auxLeftRef} position={[1.3, 0.64, -0.2]} color="#ffe6bd" intensity={0} distance={4} decay={2} />
      <pointLight ref={auxRightRef} position={[1.3, 0.64, 0.2]} color="#ffe6bd" intensity={0} distance={4} decay={2} />
      <pointLight ref={tailLightRef} position={[-1.25, 0.78, 0]} color="#ff2418" intensity={0} distance={4} decay={2} />
    </group>
  );
}
