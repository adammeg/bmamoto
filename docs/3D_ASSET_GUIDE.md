# Guide de l'expérience 3D et du modèle BMA Fighter 125

## 1. Trois modes, un seul défaut de production

Le mode est piloté par `NEXT_PUBLIC_3D_MODE` (lu dans `src/config/experience.ts`). **La variable est inlinée au build** : changer de mode impose de reconstruire l'application.

| `NEXT_PUBLIC_3D_MODE` | Comportement | Usage |
| --- | --- | --- |
| `photo` (défaut, ou valeur absente/invalide) | Expérience photo réelle de la BMA Fighter 125 (7 chapitres) | **Production** |
| `development` | Modèle 3D procédural de développement, avec la mention « Aperçu 3D de développement — modèle non définitif » dans la colonne de texte et dans un badge de la scène | Démonstration / validation technique uniquement |
| `official` | Charge le GLB officiel déclaré dans `model3D` (statut `official`). Si aucun GLB officiel validé n'existe, l'accueil retombe sur l'expérience `photo` | Production future, après livraison du GLB |

Sélection dans `src/app/page.tsx` :

```ts
const hasOfficialModel = Boolean(model3D && model3D.status === "official" && model3D.url);
const use3D = mode === "development" || (mode === "official" && hasOfficialModel);
```

### Garde-fous et replis

- **WebGL2 indisponible** ou **`prefers-reduced-motion: reduce`** → `WebGLFallback` → expérience photo → en mouvement réduit, section d'expérience masquée et `StaticHero` affiché.
- **Erreur de scène / de chargement GLB** (`ExperienceErrorBoundary`, `ModelErrorBoundary`) → repli sur l'expérience photo.
- **Perte de contexte WebGL** (`webglcontextlost`) → repli sur l'expérience photo.
- **Hors écran** : un `IntersectionObserver` met la boucle de rendu en pause (`frameloop`) quand la section n'est plus visible.
- **Chargement différé** : `ThreeExperience` est importé via `next/dynamic(..., { ssr: false })` ; Three.js n'est pas chargé dans le bundle initial du mode photo.

Le modèle de développement (`DevelopmentFighterModel.tsx`) s'inspire des photographies réelles de la Fighter 125 (face avant lumineuse en X, pare-brise haut fumé, tabliers olive, lettrage FIGHTER, pneus crampons, porte-bagages, béquille centrale, écran de tableau de bord) mais reste volontairement grossier. Il ne doit **jamais** être présenté comme le modèle officiel : c'est pourquoi la mention de développement est obligatoire dans ce mode.

## 2. État actuel des actifs 3D

- Aucun GLB officiel n'est présent dans le dépôt (`public/models/fighter-125/` est vide).
- `model3D` vaut `null` pour la Fighter 125 et la TDM+ 125 dans `src/data/motorcycles.ts`.
- Le mode `official` sans GLB officiel retombe donc sur `photo`.

## 3. Fournir le GLB officiel

### Contraintes de scène

- **Unités** : mètres (1 unité = 1 m).
- **Repère** : avant du véhicule vers **+X**, haut vers **+Y**, droite vers **+Z** (repère Three.js).
- **Origine** : roues posées sur le sol (`y = 0`), véhicule centré autant que possible ; la caméra et les lumières sont calées sur ce repère (`src/config/camera.ts`, `SceneLighting.tsx`).
- **Transformées assemblées** : conserver dans le GLB les positions/rotations/échelles du modèle assemblé. Le code ajoute uniquement les décalages éclatés ; il ne repositionne pas les pièces.
- **Échelle / offset globaux** : possibilité d'ajuster via `model3D.scale` et `model3D.offset` dans les données produit.
- **Matériaux** : PBR (Principled BSDF) compatibles glTF 2.0 ; éviter les shaders Blender non exportables. Les découpes/lettrages officiels doivent être intégrés proprement (textures ou géométrie).
- **Orientation** : les nœuds composants doivent être des nœuds **racine** du GLB (ou enfants directs de la scène) ; leurs enfants (maillages, sous-groupes) suivent automatiquement le parent.

### Nommage des nœuds

Le mapping stable est dans **`src/config/mesh-mapping.ts`**. Les noms sont sensibles à la casse ; les minuscules exactes sont attendues :

| Composant (`ComponentId`) | Nœud(s) GLB attendu(s) | Chapitre |
| --- | --- | --- |
| `chassis` | `chassis` | 2 — Mécanique |
| `engine` | `engine` | 2 |
| `transmission` | `transmission` | 2 |
| `exhaust` | `exhaust` | 2 |
| `frontWheel` | `front_wheel` | 3 — Maîtrise |
| `rearWheel` | `rear_wheel` | 3 |
| `frontSuspension` | `front_suspension` | 3 |
| `rearSuspension` | `rear_suspension` | 3 |
| `frontBraking` | `front_braking` | 3 |
| `rearBraking` | `rear_braking` | 3 |
| `frontMudguard` | `front_mudguard` | 4 — Caractère |
| `rearMudguard` | `rear_mudguard` | 4 |
| `leftBodyPanel` | `body_panel_left` | 4 |
| `rightBodyPanel` | `body_panel_right` | 4 |
| `frontBodywork` | `front_bodywork` | 4 |
| `floorboard` | `floorboard` | 4 |
| `seat` | `seat` | 5 — Finition |
| `handlebar` | `handlebar` | 5 |
| `dashboard` | `dashboard` | 5 |
| `windscreen` | `windscreen` | 5 |
| `rearLuggageRack` | `rear_luggage_rack` | 5 |
| `centralHeadlight` | `central_headlight` | 6 — Signature |
| `xLedLighting` | `x_led_lighting` | 6 |
| `auxiliaryLights` | `auxiliary_lights` | 6 |
| `rearLighting` | `rear_lighting` | 6 |

Règles de résolution (`resolveComponentId`) :

1. Correspondance exacte avec un nom listé ci-dessus (ou en minuscules).
2. Sinon, un nœud dont le nom commence par `<nom_composant>_` ou `<nom_composant>.` (ex. `front_wheel_rim`, `front_wheel.001`) est reconnu s'il n'est pas déjà enfant d'un nœud composant.
3. Les nœuds non reconnus restent statiques (non animés) ; ils ne bloquent pas le chargement.

### Décalages éclatés et annotations

- Les décalages/rotations éclatés par composant, les ancrages d'annotation et les phases sont définis dans **`src/config/assembly.ts`** (`assemblyComponents`).
- Les offsets sont exprimés en mètres dans le repère du modèle assemblé, appliqués en plus de la position de base du nœud.
- En mode éclaté (`progress` avant le chapitre du composant), le composant est décalé et pivoté ; il revient à sa place en traversant le chapitre (`getComponentAssembly` dans `src/lib/assembly-engine.ts`).
- Les libellés d'annotations et les ancrages peuvent être ajustés dans `assemblyComponents` sans toucher au GLB.

### Étapes Blender → GLB

1. Importer le CAD/les sources 3D fournies par BMA dans Blender.
2. Vérifier l'échelle en mètres et l'orientation (+X avant, +Y haut, +Z droite), roues à `y = 0`.
3. Regrouper les maillages par composant ; nommer chaque nœud racine exactement comme dans le tableau ci-dessus. Ne pas laisser de suffixe `.001` sur le nœud composant lui-même (les suffixes sur les enfants sont tolérés).
4. Conserver les transformées assemblées ; appliquer les échelles/rotations indésirables sur les maillages enfants si nécessaire (`Ctrl+A` dans Blender) sans déplacer le composant.
5. Préparer les matériaux PBR et les textures officielles ; éviter les textures trop lourdes.
6. Optimiser : décimation raisonnable, fusion des matériaux, textures ≤ 2048 px (1024 px pour la version mobile), compression Draco ou Meshopt si l'outillage de chargement le prend en charge (sinon glTF non compressé mais allégé).
7. Exporter en glTF binaire `.glb` (glTF 2.0, +Y up, inclure les matériaux et textures).
8. Exporter une version mobile allégée si le poids desktop dépasse environ 8–10 Mo.
9. Placer les fichiers dans `public/models/fighter-125/` (ex. `bma-fighter-125.glb`, `bma-fighter-125-mobile.glb`).
10. Déclarer le modèle dans `src/data/motorcycles.ts` :

```ts
model3D: {
  url: "/models/fighter-125/bma-fighter-125.glb",
  mobileUrl: "/models/fighter-125/bma-fighter-125-mobile.glb", // optionnel
  status: "official",
  // components: [...], // optionnel : restreindre les composants animés
  // scale: 1,
  // offset: [0, 0, 0],
},
```

11. Reconstruire avec `NEXT_PUBLIC_3D_MODE=official npm run build` (ou `--build-arg NEXT_PUBLIC_3D_MODE=official` en Docker).
12. Contrôler : chargement du GLB, chaque chapitre (assemblage/désassemblage), annotations, lumières (allumage vers 0,808–0,878), écran (0,68–0,78), révélation finale, absence d'erreur console, comportement mobile, repli si le GLB est retiré ou invalide.

### Vérification avant mise en production

- Le GLB s'affiche sans décalage visible avec les lumières et la caméra existantes (sinon ajuster `camera.ts`, `SceneLighting.tsx`, `scale`/`offset`).
- Les 25 nœuds attendus sont présents (ou au moins ceux nécessaires aux chapitres animés).
- Poids raisonnable, pas de texture manquante (vérifier la console réseau).
- Le badge « Aperçu 3D de développement » **n'apparaît pas** en mode `official` (remplacé par la mention officielle définie dans `experience.ts`).
- Le mode `photo` reste le défaut de production tant que BMA n'a pas validé le GLB.

## 4. Fichiers de l'expérience 3D

| Fichier | Rôle |
| --- | --- |
| `src/config/experience.ts` | Mode d'expérience et libellés des mentions |
| `src/config/assembly.ts` | Composants, phases, offsets éclatés, ancrages, marqueurs |
| `src/config/mesh-mapping.ts` | Correspondance noms de nœuds GLB ↔ composants |
| `src/config/camera.ts` | Keyframes de caméra (position, cible, FOV) |
| `src/lib/assembly-engine.ts` | Fonctions pures : phase, progression, assemblage, lumière, écran, caméra, store |
| `src/components/home/HomeExperience3D.tsx` | Détection WebGL2 / mouvement réduit, chargement dynamique, repli |
| `src/components/three/ThreeExperience.tsx` | Section de scroll 3D, Canvas, overlay, pause hors écran, perte de contexte |
| `src/components/three/MotorcycleScene.tsx` | Scène, caméra, lumières, Suspense + frontière d'erreur modèle |
| `src/components/three/ModelLoader.tsx` | Choix GLB officiel / modèle de développement, `ModelErrorBoundary` |
| `src/components/three/MotorcycleModel.tsx` | Chargement `useGLTF`, animation des nœuds composants |
| `src/components/three/DevelopmentFighterModel.tsx` | Modèle procédural de développement (non définitif) |
| `src/components/three/CameraController.tsx` | Interpolation caméra depuis `getCameraState` |
| `src/components/three/SceneLighting.tsx` | Lumières, sol (fond `#020203`, sol sombre pour détacher le modèle), ambiance |
| `src/components/three/TechnicalAnnotations.tsx` | Annotations HTML projetées |
| `src/components/three/WebGLFallback.tsx` | Repli photo + frontière d'erreur de scène |

## 5. Notes de performance et de rendu

- `Canvas` utilise `shadows="percentage"` pour éviter l'avertissement de dépréciation de `PCFSoftShadowMap` dans Three.js récent.
- Un message console `THREE.Clock: This module has been deprecated. Please use THREE.Timer instead.` peut apparaître : il provient des internes de React Three Fiber et est sans effet fonctionnel.
- Le rendu est mis en pause quand la section sort de l'écran ; la scène est démontée au passage en repli.
- Les ressources GPU du modèle de développement sont libérées au démontage (`dispose` géométries, matériaux, textures).
