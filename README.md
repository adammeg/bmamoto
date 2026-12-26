# BMA Motos — Best Moto Advanced

Site vitrine officiel de **BMA Motos** (Tunisie), construit avec Next.js 16 (App Router), React 19, TypeScript strict, Tailwind CSS v4, GSAP ScrollTrigger, Three.js / React Three Fiber et Nodemailer.

Le site présente la gamme BMA (BMA Fighter 125, BMA TDM+ 125), l'entreprise, et permet de contacter l'équipe par formulaire ou WhatsApp. Il n'y a **ni e-commerce, ni paiement, ni base de données, ni back-office** : les contenus sont versionnés dans le dépôt et le formulaire envoie un e-mail via SMTP.

## Fonctionnalités

- **Accueil immersif** : expérience pilotée par le défilement en 7 chapitres (Ingénierie, Mécanique, Maîtrise, Caractère, Finition, Signature, Révélation) autour de la BMA Fighter 125.
  - Mode production par défaut : `photo` — photographies réelles de la Fighter 125 (section 500svh desktop / 380svh mobile, scène collante 100svh, chorégraphie réversible).
  - Mode 3D de développement (`NEXT_PUBLIC_3D_MODE=development`) : modèle procédural étiqueté « Aperçu 3D de développement — modèle non définitif », jamais présenté comme le modèle officiel.
  - Mode 3D officiel (`NEXT_PUBLIC_3D_MODE=official`) : charge le GLB officiel déclaré dans les données produit ; sans GLB officiel validé, l'expérience retombe sur `photo`.
  - Repli automatique vers la photo si WebGL2 est indisponible, en cas de mouvement réduit, d'erreur de scène ou de perte de contexte WebGL.
- **Sections d'accueil** : gamme, équipements confirmés (matrice comparative), marque, appel au contact.
- **Catalogue** `/motos` et fiches produits dynamiques `/motos/[slug]` (galerie avec visionneuse accessible, caractéristiques approuvées uniquement, liens contact/WhatsApp pré-remplis).
- **Pages** : `/a-propos`, `/contact`, `/mentions-legales`, `/politique-de-confidentialite`, page 404 française (`noindex`).
- **Formulaire de contact** : validation Zod côté client et serveur, honeypot, limitation de débit (5 demandes / 15 min / IP), limite de corps 20 Ko, protection contre l'injection d'en-têtes, messages français, succès affiché uniquement après confirmation SMTP.
- **SEO** : métadonnées par page, canonicals, Open Graph/Twitter, JSON-LD (Organization, WebSite, LocalBusiness, BreadcrumbList, Product sans prix), `sitemap.xml`, `robots.txt`, en-têtes de sécurité CSP et associés.
- **Accessibilité** : lien d'évitement, focus visible, menu mobile en piège de focus avec fermeture Échap, visionneuse accessible, version statique du héros en `prefers-reduced-motion`, textes alternatifs.
- **Footer** : année dynamique, mention `© BMA Motos — Tous droits réservés.`, crédit agence activable/désactivable par variable d'environnement.

## Stack technique

| Outil | Rôle |
| --- | --- |
| Next.js 16.5 (`cacheComponents`, `partialPrefetching`, `output: "standalone"`) | Framework, rendu, routage, optimisations |
| React 19.3 + TypeScript strict | Interface |
| Tailwind CSS v4 (`@tailwindcss/turbopack`) | Styles |
| GSAP + ScrollTrigger | Chorégraphie liée au défilement |
| Three.js + React Three Fiber + Drei | Expérience 3D optionnelle |
| Zod 4 | Validation du formulaire |
| Nodemailer | Envoi SMTP |
| lucide-react | Icônes |

## Démarrage rapide

Prérequis : Node.js 20.9 ou plus récent (développé et validé avec Node 26), npm.

```bash
npm ci
cp .env.example .env.local   # renseigner au minimum les variables utiles
npm run dev
```

Le site est disponible sur `http://localhost:3000`.

### Variables d'environnement

Voir `.env.example` pour la liste commentée.

- **Publiques (inlinées au build)** : `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_WHATSAPP_NUMBER`, `NEXT_PUBLIC_SHOW_AGENCY_CREDIT`, `NEXT_PUBLIC_3D_MODE`. Toute modification nécessite un nouveau build.
- **Serveur uniquement** : `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASSWORD`, `SMTP_FROM`, `CONTACT_EMAIL`.
- `NEXT_PUBLIC_BUILD_YEAR` est injectée automatiquement par `next.config.ts` pour l'année de prérendu ; le client affiche ensuite l'année réelle.

### Changer de mode d'expérience

```bash
# Production (défaut)
npm run build

# Aperçu 3D de développement (étiqueté, non définitif)
NEXT_PUBLIC_3D_MODE=development npm run build

# Modèle 3D officiel (si model3D.status === "official" dans les données)
NEXT_PUBLIC_3D_MODE=official npm run build
```

Sous PowerShell : `$env:NEXT_PUBLIC_3D_MODE="development"; npm run build`.

## Scripts

```bash
npm run dev      # serveur de développement
npm run build    # build de production (sortie standalone)
npm run start    # serveur Next.js de production
npm run lint     # ESLint
npx tsc --noEmit # vérification TypeScript
```

## Routes

| Route | Description |
| --- | --- |
| `/` | Accueil : expérience Fighter 125 + gamme + équipements + marque + contact |
| `/motos` | Catalogue des modèles publiés |
| `/motos/fighter-125` | Fiche BMA Fighter 125 |
| `/motos/tdm-plus-125` | Fiche BMA TDM+ 125 |
| `/a-propos` | Présentation de BMA Motos |
| `/contact` | Formulaire de contact et coordonnées |
| `/mentions-legales` | Mentions légales |
| `/politique-de-confidentialite` | Politique de confidentialité |
| `/api/contact` | `POST` — envoi du formulaire (JSON uniquement) |
| `/sitemap.xml`, `/robots.txt` | Indexation |
| `*` | Page 404 française (`noindex`) |

## Production

```bash
npm ci
npm run build
PORT=3000 HOSTNAME=127.0.0.1 node .next/standalone/server.js
```

La sortie standalone nécessite de copier `public` et `.next/static` dans `.next/standalone` (déjà fait dans l'image Docker). Voir `docs/DEPLOYMENT.md`.

Docker :

```bash
docker build -t bma-motos \
  --build-arg NEXT_PUBLIC_SITE_URL=https://bmamoto.tn \
  --build-arg NEXT_PUBLIC_WHATSAPP_NUMBER=21628483004 \
  --build-arg NEXT_PUBLIC_SHOW_AGENCY_CREDIT=true \
  --build-arg NEXT_PUBLIC_3D_MODE=photo .
docker run -d --name bma-motos --env-file .env -p 127.0.0.1:3000:3000 bma-motos
```

## Contenus et données

- Les modèles et spécifications sont dans `src/data/motorcycles.ts`, validés au build par Zod (`src/types/motorcycle.ts`).
- Seules les valeurs `approved` sont publiées. Les valeurs `provisional` et `missing` ne sont jamais rendues. Voir `docs/PRODUCT_DATA_GUIDE.md` et `docs/PROVISIONAL_SPECS.md`.
- Les visuels et le logo actuels proviennent des éléments fournis / générés ; les actifs officiels manquants sont listés dans `docs/MISSING_ASSETS.md`.

## Documentation

- [`docs/DESIGN_SYSTEM.md`](docs/DESIGN_SYSTEM.md) — palette, typographie, composants, mouvement, accessibilité.
- [`docs/PRODUCT_DATA_GUIDE.md`](docs/PRODUCT_DATA_GUIDE.md) — structure des données produits et processus de publication.
- [`docs/3D_ASSET_GUIDE.md`](docs/3D_ASSET_GUIDE.md) — pipeline Blender → GLB, noms de nœuds, modes photo/développement/officiel.
- [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md) — VPS, Docker, Nginx, HTTPS, SMTP, variables de build.
- [`docs/QA_REPORT.md`](docs/QA_REPORT.md) — vérifications réellement effectuées et points restants.
- [`docs/MISSING_ASSETS.md`](docs/MISSING_ASSETS.md) — actifs et informations à fournir.
- [`docs/PROVISIONAL_SPECS.md`](docs/PROVISIONAL_SPECS.md) — données provisoires non publiées.

## Scripter les visuels de marque

`scripts/generate-brand-assets.py` régénère les images Open Graph (`public/og/*.jpg`), le logo de secours (`public/brand/bma-logo.png`), l'icône Apple (`src/app/apple-icon.png`) et le favicon SVG (`src/app/icon.svg`). Ces éléments sont des substituts en attendant les fichiers officiels de la marque.
