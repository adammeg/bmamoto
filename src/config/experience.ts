export type ExperienceMode = "photo" | "development" | "official";

/**
 * Mode de l'expérience d'accueil, piloté par `NEXT_PUBLIC_3D_MODE` :
 *  - `photo` (défaut, production) : photographies réelles de la BMA Fighter 125.
 *  - `development` : modèle 3D procédural de développement, clairement étiqueté
 *    « Aperçu 3D de développement — modèle non définitif ».
 *  - `official` : GLB officiel déclaré dans `model3D` (repli sur `photo` s'il
 *    n'existe pas de modèle officiel validé).
 */
export function getExperienceMode(): ExperienceMode {
  const raw = process.env.NEXT_PUBLIC_3D_MODE?.trim().toLowerCase();
  if (raw === "development" || raw === "official") return raw;
  return "photo";
}

export const development3DNotice = "Aperçu 3D de développement — modèle non définitif";

export const official3DNotice = "Modèle 3D officiel BMA Fighter 125";
