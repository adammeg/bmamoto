# Guide des données produits

Toutes les données publiques des modèles vivent dans **`src/data/motorcycles.ts`**. Le schéma de validation est défini avec Zod dans **`src/types/motorcycle.ts`** et appliqué au chargement du module : une entrée mal formée fait échouer le build (`motorcycleSchema.parse`).

## 1. Règle de publication

Chaque information technique porte un **statut de validation** (`validationStatusSchema`) :

| Statut | Signification | Affiché publiquement |
| --- | --- | --- |
| `approved` | Confirmé par BMA Motos ou directement vérifiable sur la photographie officielle fournie | **Oui** |
| `provisional` | À confirmer par BMA Motos | **Non, jamais** |
| `missing` | Non renseigné | **Non, jamais** |

Les helpers de `src/lib/motorcycles.ts` filtrent avant rendu :

- `getApprovedSpecifications()` — ne conserve que les groupes et valeurs `approved` (un groupe vide disparaît).
- `getApprovedKeyHighlights()` — ne conserve que les points clés `approved`.
- `getApprovedDesignDetails()` — ne conserve que les partis pris `approved`.
- `getApprovedColours()` — ne conserve que les coloris `approved`.
- `getPublishedMotorcycles()` — ne retourne que les modèles `publicationStatus: "published"`.

Règle éditoriale : **ne jamais publier de statistique, prix, date, certification, performance ou caractéristique non confirmée**. Une fiche incomplète est préférable à une fiche inventée. Ne pas recopier de fiches tierces non vérifiées.

## 2. Structure d'un modèle

Champs validés par `motorcycleSchema` :

| Champ | Type / contraintes | Rôle |
| --- | --- | --- |
| `id` | string non vide | Identifiant interne |
| `slug` | `^[a-z0-9]+(?:-[a-z0-9]+)*$` | Segment d'URL `/motos/<slug>` |
| `name` | string | Nom affiché (ex. « BMA Fighter 125 ») |
| `category` | `"Scooter" \| "Moto"` | Catégorie |
| `displacement` | string | Cylindrée affichée (ex. « 125 cc ») |
| `shortDescription` | ≥ 10 caractères | Accroche (cartes, héros produit, métadonnées) |
| `description` | ≥ 20 caractères | Texte de présentation |
| `heroKicker` | string | Sur-titre du héros produit |
| `heroTheme` | `"carbon" \| "paper"` | Thème de la fiche : sombre (`carbon`) ou clair (`paper`) |
| `featured` | boolean | Mise en avant dans l'accueil |
| `publicationStatus` | `"published" \| "draft"` | Un brouillon n'a ni page, ni entrée sitemap, ni carte |
| `heroImage` | chemin `/...` ou `null` | Visuel principal |
| `heroImageAlt` | ≥ 3 caractères | Texte alternatif |
| `gallery` | tableau `{ src, alt, view }` | Galerie ; `view` parmi `front`, `rear`, `left`, `right`, `three-quarter`, `dashboard`, `lighting`, `detail` |
| `colours` | tableau `{ name, image, status }` | Coloris ; seuls les `approved` sont rendus |
| `keyHighlights` | tableau `{ label, value: ValidatedText }` | Points clés du héros (max 3 conseillés) |
| `specifications` | groupes `{ id, items: [{ label, value: ValidatedText }] }` | `id` parmi `motorisation`, `transmission`, `partie-cycle`, `dimensions`, `equipements` |
| `designDetails` | tableau `{ title, description, status }` | Partis pris éditoriaux |
| `technicalSheet` | `{ url, label? }` ou `null` | PDF de fiche technique (lien affiché uniquement si renseigné) |
| `model3D` | `{ url, mobileUrl?, status: "official" \| "development", components?, scale?, offset? }` ou `null` | GLB officiel utilisé par `NEXT_PUBLIC_3D_MODE=official` |
| `seo` | `{ title, description, ogImage? }` | Métadonnées de la fiche (title absolu) |
| `sources` | `{ label, url }[]` (optionnel) | Sources vérifiables des informations publiées |

`ValidatedText` : `{ value: string; status: "approved" | "provisional" | "missing"; source?: string }`.

## 3. État actuel des données

### BMA Fighter 125 (`slug: "fighter-125"`)

- Thème `carbon`, modèle mis en avant (`featured: true`), publié.
- Galerie : 11 visuels réels dans `public/images/fighter-125/` (trois-quarts, face avant, trois-quarts côté + 8 détails).
- Spécifications publiées : cylindrée **125 cc** uniquement (le groupe Motorisation reste donc seul visible).
- Points clés publiés : Cylindrée 125 cc, Catégorie Scooter, Éclairage avant « Signature LED en X ».
- Partis pris publiés : signature lumineuse en X, silhouette aventureuse, partie-cycle apparente, porte-bagages arrière.
- Coloris : 4 entrées `provisional` (Noir, Rouge, Or, Jaune) — **non affichées**.
- `technicalSheet: null`, `model3D: null`.
- Toutes les autres valeurs sont `provisional` : voir `docs/PROVISIONAL_SPECS.md`.

### BMA TDM+ 125 (`slug: "tdm-plus-125"`)

- Thème `paper`, non mis en avant, publié.
- Galerie : 3 visuels dans `public/images/tdm-plus-125/`.
- Spécifications publiées : cylindrée 125 cc ; freins avant et arrière à disque ; système CBS (freinage combiné) ; éclairage LED ; compteur digital ; port USB à charge rapide.
- Partis pris publiés : freinage double disque CBS, éclairage LED, compteur digital, port USB à charge rapide.
- Sources : deux publications officielles BMA Motos (voir `sources` dans les données et ci-dessous).
- `colours: []`, `technicalSheet: null`, `model3D: null`.

Sources TDM+ actuellement référencées :

- [BMA Motos — équipements du TDM+](https://www.facebook.com/permalink.php?story_fbid=pfbid02s1e5SFAQK5RGPd8fPZAKZSdfHsBWJE8bzBG5Y1icAVodcpdqrggYC2ZZUckKQ6hol&id=61575947168283)
- [BMA Motos — présentation du freinage CBS](https://www.facebook.com/61575947168283/posts/bma-tdm-prenez-la-route-avec-style-envie-dallier-%C3%A9l%C3%A9gance-confort-et-s%C3%A9curit%C3%A9-d%C3%A9/122193859238864905/)

## 4. Approuver une donnée provisoire

1. Obtenir la confirmation écrite de BMA Motos (ou une source officielle vérifiable) pour la valeur exacte.
2. Remplacer la valeur si nécessaire et passer `status` de `provisional` à `approved` dans `src/data/motorcycles.ts`.
3. Ajouter éventuellement `source` dans le `ValidatedText` pour tracer l'origine.
4. Vérifier que la valeur n'entre pas en contradiction avec une photo publiée.
5. Lancer `npx tsc --noEmit`, `npm run lint`, `npm run build`, puis contrôler la fiche `/motos/<slug>`.

Pour ajouter une nouvelle caractéristique absente (puissance, couple, poids, réservoir, consommation, dimensions, garantie…) :

1. Ajouter une entrée `{ label, value: { value: "...", status: "provisional" } }` dans le groupe pertinent (ou créer le groupe `dimensions`).
2. Ne la passer `approved` qu'après confirmation.

## 5. Ajouter un modèle

1. **Données** : dupliquer une entrée existante dans `rawMotorcycles` avec un `id` et un `slug` uniques, `publicationStatus: "draft"` le temps de la préparation.
2. **Images** : placer les visuels officiels dans `public/images/<slug>/` (noms en minuscules, sans espaces). Utiliser un PNG détouré pour `heroImage` si possible ; vérifier chaque image à l'écran.
3. **Galerie** : déclarer les images dans `gallery` avec un `alt` descriptif en français et une `view` adaptée.
4. **Coloris** : n'ajouter que les coloris disposant d'une photo officielle ; les laisser `provisional` tant qu'ils ne sont pas confirmés.
5. **Spécifications** : ne déclarer `approved` que les valeurs confirmées. Le reste peut rester `provisional` (jamais affiché) ou être omis.
6. **Partis pris** : rédiger des descriptions factuelles, sans superlatifs chiffrés non prouvés.
7. **SEO** : rédiger `seo.title` (format « BMA … Tunisie | … BMA Motos »), `seo.description`, et fournir `public/og/<slug>.jpg` (1200×630).
8. **Publication** : passer `publicationStatus: "published"`. La page `/motos/<slug>`, la carte catalogue, le footer, le sitemap et les JSON-LD sont générés automatiquement.
9. **Vérifier** : build + contrôle visuel desktop/mobile de `/motos`, de la fiche et de la 404 pour un slug inconnu.

## 6. Fichiers concernés

| Fichier | Rôle |
| --- | --- |
| `src/types/motorcycle.ts` | Schéma Zod, libellés des groupes de spécifications |
| `src/data/motorcycles.ts` | Contenu des modèles |
| `src/lib/motorcycles.ts` | Sélecteurs et filtres `approved` / `published` |
| `src/app/motos/page.tsx` | Catalogue |
| `src/app/motos/[slug]/page.tsx` | Fiche produit dynamique (`generateStaticParams`, `generateMetadata`, JSON-LD) |
| `src/components/motos/ModelCard.tsx` | Carte modèle (accueil + catalogue) |
| `src/components/motos/ProductGallery.tsx` | Galerie et visionneuse accessible |
| `src/lib/seo.ts` | JSON-LD Organization, WebSite, LocalBusiness, BreadcrumbList, Product |
| `src/config/brand.ts` | Textes éditoriaux de l'accueil |
| `src/config/site.ts` | Coordonnées, navigation, sujets de contact |

## 7. Bonnes pratiques

- Tous les textes publics sont en français.
- Les chemins d'images commencent par `/` et correspondent à un fichier réellement présent dans `public/`.
- Ne pas supprimer une image référencée dans `gallery` sans mettre à jour les données.
- Ne pas modifier les statuts pour « remplir » une fiche : une fiche courte et exacte est conforme à la ligne éditoriale.
- Après toute modification : `npx tsc --noEmit && npm run lint && npm run build`.
