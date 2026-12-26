# Guide d'intégration du modèle 3D

## État actuel

Le modèle 3D officiel du BMA Fighter 125 n'est pas fourni dans le dépôt. L'expérience utilise donc exclusivement les photographies officielles disponibles comme solution de production. Aucun modèle générique n'est publié comme étant le vrai Fighter.

## Remplacement du modèle

1. Importer le CAD ou les fichiers 3D dans Blender.
2. Vérifier l'échelle en mètres et l'orientation avant.
3. Séparer les composants selon `src/config/assembly.ts`.
4. Conserver les transformées assemblées.
5. Stocker les positions éclatées dans `src/config/assembly.ts`.
6. Ajouter un mapping stable dans `src/config/mesh-mapping.ts`.
7. Préparer les matériaux PBR et les graphismes officiels.
8. Optimiser la géométrie et les textures.
9. Exporter un GLB compressé.
10. Fournir une version mobile allégée.
11. Placer l'actif dans `public/models/fighter-125/`.
12. Configurer son chemin dans les données du modèle.

La logique GSAP reste pilotée par `AssemblyExperience.tsx`. Elle doit être remplacée par un contrôleur de composants sans dupliquer le gestionnaire de défilement.
