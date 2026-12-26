# Système de design BMA Motos

Identité visuelle du site : sobre, technique et premium. Noir profond dominant, photographie produit réelle en grand format, typographie éditoriale en capitales, accents rouges réservés aux actions et repères importants. Le rouge n'est jamais décoratif : il signale l'action, le chapitre actif ou un point d'attention.

## 1. Palette

Jetons définis dans `src/app/globals.css` (`@theme` + `:root`) et `src/config/brand.ts`.

| Rôle | Jeton Tailwind | Variable CSS | Valeur |
| --- | --- | --- | --- |
| Noir profond (fond principal) | `bg-deep` | `--color-deep` / `--deep` | `#030303` |
| Carbone (sections sombres) | `bg-carbon` | `--color-carbon` / `--carbon` | `#080808` |
| Graphite (surfaces) | `bg-graphite` | `--color-graphite` / `--graphite` | `#191919` |
| Acier / gris métallique | `text-steel` | `--color-steel` / `--metal` | `#B5BBC3` |
| Rouge course | `bg-race` / `text-race` | `--color-race` / `--red` | `#E10600` |
| Blanc cassé | `text-bone` | `--color-bone` / `--off-white` | `#F5F5F5` |
| Papier (thème clair TDM+) | `bg-paper` | `--color-paper` / `--paper` | `#ECEAE4` |
| Encre (texte sur papier) | `text-ink` | `--color-ink` / `--ink` | `#0B0B0B` |

Usages :

- Fond global `--deep`, sections sombres `--carbon` / `--graphite`.
- Texte principal `--off-white` ; textes secondaires via opacités (`text-bone/65`, `text-bone/45`, etc.) plutôt que des gris supplémentaires.
- La fiche TDM+ utilise le thème clair `paper` (`heroTheme: "paper"`) pour distinguer les deux modèles ; le reste du site reste sombre.
- Sélection de texte : rouge, texte blanc. `color-scheme: dark` sur `html`.

## 2. Typographie

Polices chargées via `next/font/google` dans `src/app/layout.tsx` (auto-hébergées au build, aucune requête Google au runtime) :

- **Titres** : Space Grotesk (`--font-display` / `--ff-display`), poids 700, `text-wrap: balance`.
- **Corps** : Manrope (`--font-sans` / `--ff-body`).
- **Technique / libellés** : IBM Plex Mono (`--font-mono` / `--ff-mono`), poids 400/500/600, capitales et interlettrage large.

Classes utilitaires clés :

- `.headline` : Space Grotesk 700, `letter-spacing: -0.035em`, `line-height: 0.88`, capitales.
- `.kicker` : mono, petite taille, capitales, interlettrage `0.2em`, préfixé d'un tiret rouge (`::before`).
- `.mono` : mono, `0.69rem`, interlettrage `0.16em`, capitales.
- `.lede` : texte d'introduction fluide (`clamp`), opacité réduite.
- Les grands titres de section combinent `clamp()` et `tracking` négatif ; les tailles mobiles sont toujours définies avant les tailles `md:`.

## 3. Mise en page et espacements

- `.shell` : largeur `min(100% - 2 * --shell-pad, 1480px)`, centrée. `--shell-pad: clamp(1.25rem, 4vw, 4.5rem)`.
- `.shell-wide` : variante large (max 1800px) pour les scènes immersives.
- `.section-y` : `padding-block: clamp(5rem, 10vw, 9.5rem)`.
- Grille principale : 12 colonnes Tailwind (`md:grid-cols-12`) avec fractions stables (ex. footer 5/3/4 ou 4/2/3/3).
- `.hairline` : séparateur 1 px à 14 % de la couleur courante.
- `--nav-h: 80px`, `scroll-padding-top: 88px` pour les ancres.
- `html` et `body` utilisent `overflow-x: clip` pour neutraliser tout débordement horizontal décoratif sans casser `position: sticky`.
- Barre de défilement personnalisée sombre (`scrollbar-color`).

## 4. Composants et motifs

- **Boutons** (`.btn`, `@layer components`) : rectangulaires, sans arrondi, hauteur minimale `3.1rem`, mono capitales `0.7rem`, interlettrage `0.14em`. Variantes `.btn-primary` (rouge → blanc/encre au survol), `.btn-outline`, `.btn-dark`. Icônes Lucide avec translation au survol ; état `:disabled` avec curseur `wait`.
- **Liens fléchés** (`.link-arrow`) pour les actions secondaires.
- **Blueprint** (`.blueprint-grid`) : grille technique subtile sur fond sombre ; s'estompe pendant la phase 1 de l'expérience photo.
- **Anneau de scène** (`.stage-ring`) et **repère de défilement** (`.scroll-cue-line`) : éléments graphiques animés de l'expérience.
- **Annotations 3D** (`.annotation*`) : points et libellés techniques projetés depuis la scène Three.js (châssis, moteur, transmission, panneaux, carrosserie, selle, guidon, pare-brise, éclairage).
- **Texte évidé** (`.outline-text`) : grands chiffres décoratifs (404).
- **Grain** (`.grain::after`), **barre rouge** (`.race-bar`).
- **Copy de l'expérience** (`.phase-copy`) : blocs de texte qui se substituent au fil des chapitres ; voir `ExperienceCopy` (accroche `index = -1`, chapitres `0..6`).
- **Galerie produit** : vignettes + visionneuse plein écran (`.lightbox-panel`) avec rôle `dialog`, `aria-modal`, piège de focus, Échap, flèches gauche/droite, verrouillage du défilement.
- **Menu mobile** : panneau plein écran, rôle `dialog`, focus initial sur « Fermer le menu », piège de focus, fermeture Échap et au clic sur un lien.
- **Formulaire de contact** : champs sombres bordés, état invalide en rouge, messages d'erreur français liés aux champs, bouton désactivé pendant l'envoi, retour de statut en `role="status"` / `role="alert"`.

## 5. Expérience d'accueil

Structure commune (photo et 3D) :

- Section `#experience` de `380svh` en mobile et `500svh` en desktop, fond `deep`.
- Scène intérieure `sticky top-0 h-[100svh]`.
- Un seul `ScrollTrigger` (`scrub: 0.4`) calcule la progression `0 → 1`.
- **Photo** (`src/components/home/PhotoAssemblyExperience.tsx`, `src/lib/photo-stage.ts`) : trois calques photographiques réels (trois-quarts, trois-quarts rapproché, face avant) interpolés par keyframes (échelle, translation, opacité), allumage progressif de la signature lumineuse (`getLightLevel`, 0,808 → 0,878), disparition du blueprint (0,15 → 0,21), révélation finale (0,90 → 0,955). Les styles sont écrits directement dans le DOM ; seuls le texte et le chapitre actif passent par React.
- **3D** (`src/components/three/ThreeExperience.tsx`) : même structure de scroll, store mutable `AssemblyStore` lu à chaque frame par Three.js, annotations et copy synchronisées par React.
- **Copie** : accroche héros tant que `progress < 0.03`, puis chapitre actif.
- **Navigation de chapitres** : liste verticale `xl+` cliquable, points de progression mobile, bouton « Passer l'expérience », indicateur de défilement, barre de progression.
- **Repère de développement** : en mode `development`, le texte « Aperçu 3D de développement — modèle non définitif » apparaît dans la colonne de copie et dans un badge en bas de la scène.

## 6. Mouvement et défilement

- Courbe d'accélération standard `--ease-out: cubic-bezier(0.16, 1, 0.3, 1)` pour les micro-interactions.
- Révélations au défilement (`ScrollReveal`) : apparition douce des blocs, désactivée en mouvement réduit.
- Parallaxe pointeur désactivée sur appareils tactiles et en mouvement réduit.
- `prefers-reduced-motion: reduce` :
  - l'expérience `#experience` est masquée (`motion-reduce:hidden` dans l'expérience photo) ;
  - `StaticHero` devient visible (`motion-reduce:block`) avec le titre, les boutons et la photo trois-quarts ;
  - en mode 3D, `HomeExperience3D` bascule sur le repli photo, donc sur `StaticHero` ;
  - GSAP n'initialise pas la chorégraphie de défilement.
- La chorégraphie est une fonction pure de la progression : elle est donc réversible en remontant la page et stable au redimensionnement (`invalidateOnRefresh`).

## 7. Accessibilité

- Lien d'évitement « Aller au contenu » (`SkipLink`) vers `#contenu`.
- Structure sémantique : `header`, `nav`, `main`, sections titrées, `footer` ; un seul `h1` par page.
- Focus visible global (`:focus-visible`, contour 2 px, décalage 4 px) ; `main:focus { outline: none }` car ciblé par le skip link.
- Menus et visionneuse : gestion complète du focus et de la touche Échap, attributs ARIA (`aria-expanded`, `aria-controls`, `aria-modal`, `role="dialog"`).
- Expériences : contenu équivalent en `sr-only` pour les lecteurs d'écran, section décorative `aria-hidden`, `aria-label` sur les scènes.
- Images : `alt` descriptifs en français définis dans les données produit ; textes décoratifs masqués aux technologies d'assistance.
- Contrastes : texte principal blanc cassé sur noir ; éviter les opacités inférieures à 40 % pour du texte porteur de sens.
- Formulaires : libellés explicites, `aria-invalid`, `aria-describedby` vers les erreurs, focus automatique sur le premier champ invalide, messages d'erreur français.

## 8. Ton et contenus

- Interface intégralement en français, tutoiement proscrit, ton factuel et premium.
- Aucune statistique, date, certification, prix ou performance inventée.
- Les caractéristiques techniques publiées sont uniquement celles dont le statut est `approved` ; les autres restent internes (`provisional`) ou absentes (`missing`).
- Les chiffres et libellés de chapitres proviennent de `src/config/assembly.ts` ; les textes de marque de `src/config/brand.ts` et `src/config/site.ts`.
