# Spécifications provisoires (non publiées)

Ce document recense les informations présentes dans `src/data/motorcycles.ts` avec le statut **`provisional`**. Elles ont été préparées à partir d'éléments non confirmés officiellement et **ne sont jamais rendues sur le site public** : `getApprovedSpecifications`, `getApprovedKeyHighlights`, `getApprovedDesignDetails` et `getApprovedColours` filtrent uniquement les statuts `approved`.

> Ne pas passer une valeur en `approved` sans confirmation écrite de BMA Motos ou source officielle vérifiable. Voir `docs/PRODUCT_DATA_GUIDE.md`.

## BMA Fighter 125 (`fighter-125`)

### Spécifications provisoires

| Groupe | Libellé | Valeur provisoire | Statut |
| --- | --- | --- | --- |
| Motorisation | Type de moteur | 4 temps | `provisional` |
| Motorisation | Démarrage | Keyless | `provisional` |
| Transmission | Type de transmission | CVT | `provisional` |
| Partie-cycle | Roues | 13 pouces | `provisional` |
| Partie-cycle | Système de freinage | CBS | `provisional` |
| Équipements | Éclairage | Full LED | `provisional` |
| Équipements | Tableau de bord | Écran TFT | `provisional` |
| Équipements | Connectivité | Bluetooth / MP3 selon version | `provisional` |

### Coloris provisoires (non affichés)

| Nom | Image associée | Statut |
| --- | --- | --- |
| Noir | `/images/fighter-125/fighter-01.jpg` | `provisional` |
| Rouge | `/images/fighter-125/fighter-02.jpg` | `provisional` |
| Or | `/images/fighter-125/fighter-03.jpg` | `provisional` |
| Jaune | `/images/fighter-125/fighter-04.jpg` | `provisional` |

Les noms de coloris et la correspondance avec les visuels promotionnels doivent être confirmés par BMA avant publication.

### Données actuellement approuvées pour la Fighter 125 (rappel)

- Cylindrée : 125 cc (unique valeur `approved` publiée dans les spécifications).
- Points clés : Cylindrée 125 cc ; Catégorie Scooter ; Éclairage avant « Signature LED en X ».
- Partis pris : Signature lumineuse en X ; Silhouette aventureuse ; Partie-cycle apparente ; Porte-bagages arrière.

### Données absentes (`missing` / non renseignées)

Non publiées et non chiffrées dans le dépôt : puissance, couple, poids, dimensions, capacité du réservoir, consommation, vitesse maximale, garantie, prix, disponibilité. Toute valeur future devra être ajoutée avec sa source puis approuvée.

## BMA TDM+ 125 (`tdm-plus-125`)

Aucune donnée `provisional` n'est enregistrée dans les données actuelles : toutes les valeurs renseignées sont `approved` (cylindrée 125 cc ; frein avant et arrière à disque ; système CBS ; éclairage LED ; compteur digital ; port USB à charge rapide ; partis pris associés). Les autres caractéristiques ne sont pas renseignées et ne doivent pas être complétées à partir de fiches tierces non vérifiées. Aucun coloris n'est renseigné.

## Procédure de validation

1. BMA confirme la valeur exacte (et le libellé commercial) par écrit.
2. Mettre à jour `src/data/motorcycles.ts` : valeur exacte + `status: "approved"` + `source` si utile.
3. Retirer la ligne correspondante de ce document et de `docs/MISSING_ASSETS.md` si nécessaire.
4. Vérifier la fiche `/motos/fighter-125` (ou `/motos/tdm-plus-125`) après `npm run build`.
