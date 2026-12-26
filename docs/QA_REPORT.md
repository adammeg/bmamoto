# Rapport QA

Ce rapport ne consigne que les vérifications **réellement effectuées** sur le dépôt et le build de production. Les éléments non testés ou dépendant d'informations externes sont listés séparément en fin de document.

## 1. Environnement de test

- Windows, Git Bash, Node.js v26.13.1, Next.js 16.5.3, React 19.3.1, Three.js 0.188.
- Navigateur : Chrome de bureau piloté à distance (desktop 1280×800/1280×585 et émulation mobile 390×844, tactile).
- Serveur : build de production `standalone` exécuté localement (`PORT=3100 HOSTNAME=127.0.0.1 node .next/standalone/server.js`).
- Mode d'expérience par défaut : `photo`. Un build séparé avec `NEXT_PUBLIC_3D_MODE=development` a servi aux tests 3D.

## 2. Vérifications statiques et build

| Contrôle | Résultat |
| --- | --- |
| `npx tsc --noEmit` | Réussi, aucune erreur |
| `npm run lint` | Réussi, aucun avertissement/erreur |
| `npm run build` (mode `photo`) | Réussi — 16 routes statiques/prérendues + `/api/contact` dynamique |
| `npm run build` (`NEXT_PUBLIC_3D_MODE=development`) | Réussi |
| Sortie `standalone` | Serveur autonome opérationnel après copie de `public` et `.next/static` |
| Validation Zod des données produit | Intégrée au chargement de `src/data/motorcycles.ts` (build) |
| Démarrage sur un port occupé | Non applicable : port 3100 libéré avant chaque test |

Routes générées au build :

- `/`, `/motos`, `/motos/fighter-125`, `/motos/tdm-plus-125` (partiellement prérendu + statique), `/a-propos`, `/contact`, `/mentions-legales`, `/politique-de-confidentialite`, `/_not-found`, `/robots.txt`, `/sitemap.xml`, `/icon.svg`, `/apple-icon.png`, `/api/contact` (dynamique).

## 3. En-têtes, SEO et erreurs

| Contrôle | Résultat observé |
| --- | --- |
| En-têtes de sécurité sur `/` | `Content-Security-Policy`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy: camera=(), microphone=(), geolocation=()` présents ; `X-Powered-By` absent |
| `/robots.txt` | `User-Agent: *`, `Allow: /`, `Disallow: /api/`, `Host` et `Sitemap` vers `https://bmamoto.tn` |
| `/sitemap.xml` | URLs publiques attendues (accueil, gamme, 2 fiches, à propos, contact, 2 pages légales) ; aucune date `lastModified` inventée |
| `/page-inexistante` | HTTP 404, titre « Page introuvable », meta `noindex, follow`, contenu français |
| `/motos/inconnu` | HTTP 404 avec la même page française |
| JSON-LD | Organization, WebSite, LocalBusiness sur le site ; BreadcrumbList + Product sur les fiches ; aucun prix ni offre fictive |
| Open Graph / Twitter | Images 1200×630 présentes (`/og/bma-og.jpg`, `/og/fighter-125.jpg`, `/og/tdm-plus-125.jpg`) et vérifiées visuellement |

## 4. API de contact — matrice testée

Tests envoyés directement contre le serveur standalone, sans identifiants SMTP :

| Cas | Résultat |
| --- | --- |
| `Content-Type: text/plain` | `415` — « Le format de la demande est invalide. » |
| JSON mal formé | `400` — message français |
| Validation échouée (champs manquants/invalides) | `400` — message + `issues` avec messages français (nom, téléphone, e-mail, message, champ technique, etc.) |
| Corps > 20 Ko | `413` — « La demande est trop volumineuse. » |
| Honeypot `website` rempli | `400` — « Votre demande n’a pas pu être envoyée. » |
| Envoi valide sans SMTP configuré (1 à 5) | `503` — « Le service de messagerie n’est pas encore configuré. Vous pouvez nous joindre par téléphone ou sur WhatsApp. » |
| 6e envoi en moins de 15 min | `429` avec `Retry-After` et message français |
| En-têtes de réponse | `Cache-Control: no-store` |
| Avec SMTP configuré | **Non testé** (pas d'identifiants SMTP réels disponibles) — voir section 8 |

Note : la limitation de débit est en mémoire et se réinitialise au redémarrage du serveur ; les tests depuis localhost partagent le même compteur.

## 5. Parcours navigateur — bureau (mode `photo`)

### Accueil `/`

- Héros et expérience photo : les 7 chapitres (Ingénierie, Mécanique, Maîtrise, Caractère, Finition, Signature, Révélation) ont été parcourus au défilement ; textes, repères de chapitres, calques photographiques, allumage lumineux et révélation finale s'affichent correctement.
- Libellé du blueprint repositionné pour ne plus passer sous la barre de navigation (corrigé, rebuild, revérifié).
- Section gamme : titre et deux cartes modèles (Fighter 125, TDM+ 125).
- Section équipements : lignes d'équipements et matrice comparative.
- Section marque, appel au contact et footer : coordonnées, liens, mention `© 2026 BMA Motos — Tous droits réservés.`, crédit « Conception et développement : Dynamis Solution » vers `https://dynamissolution.tn/`.
- Aucune erreur console.

### Catalogue `/motos`

- Titre, H1, canonical présents ; deux cartes avec textes ; aucune erreur console.

### Fiche `/motos/fighter-125`

- Titre, description, canonical, Open Graph et JSON-LD (Organization, BreadcrumbList, Product) vérifiés.
- 11 images de galerie chargées sans image cassée.
- Spécifications affichées : uniquement les valeurs `approved` (Motorisation — Cylindrée 125 cc). Aucune section coloris, aucun lien PDF (données `null`/`provisional` correctement masquées).
- Visionneuse : ouverture, rôle `dialog`, focus sur le bouton de fermeture, verrouillage du défilement, `ArrowRight` passe à l'image 2/11, `Escape` ferme et restaure le focus.
- Liens contact et WhatsApp portent `?model=BMA+Fighter+125&subject=Informations+sur+une+moto` (ou message pré-rempli équivalent).
- Aucune erreur console.

### Fiche `/motos/tdm-plus-125`

- Thème clair `paper` (en-tête papier/encre, fond de page papier).
- Spécifications approuvées affichées : 125 cc, frein avant Disque, frein arrière Disque, système CBS, éclairage LED, compteur digital, port USB charge rapide.
- Aucune image cassée, aucune erreur console.

### `/a-propos`

- Sections et titres présents, liens vers les modèles fonctionnels, aucune erreur console.

### `/contact?model=BMA%20Fighter%20125&subject=Informations%20sur%20une%20moto`

- Pré-sélection du modèle, du sujet et message pré-rempli ; 6 sujets disponibles.
- Honeypot hors écran, `tabIndex=-1`, parent `aria-hidden`.
- Soumission invalide : erreurs françaises affichées, focus automatique sur le premier champ invalide.
- Soumission valide sans SMTP : état de chargement, puis message 503 français, bouton réactivé, saisie conservée.

### Pages légales et 404

- `/mentions-legales` et `/politique-de-confidentialite` : toutes les sections rendues, aucune erreur console.
- Page 404 : rendu français, aucune erreur console (seul un avertissement de préchargement de police a été observé sur cette page).

## 6. Mobile 390×844 (tactile)

- Aucun débordement horizontal sur les routes testées après ajout de `overflow-x: clip` sur `html` et `body`.
- Accueil : section d'expérience de `380svh` (≈ 3207 px), scène collante de 844 px ; chapitres 3 et 6 vérifiés visuellement.
- Menu mobile : ouverture (dialog « Menu principal », focus sur « Fermer le menu », verrouillage du défilement, `aria-expanded` et libellé du bouton mis à jour), piège de focus (Tab du dernier élément revient au premier), fermeture par Échap avec restauration du focus, fermeture après clic sur un lien de navigation.
- Captures contrôlées pour `/motos`, `/motos/fighter-125` et `/contact`.

## 7. Mouvement réduit et mode 3D de développement

### `prefers-reduced-motion: reduce`

- `#experience` masquée (`display: none`), `StaticHero` visible avec le titre « Un design qui impose. », boutons et photographie ; aucun texte de chargement 3D.
- Vérifié sur le build `photo` et sur le build `development` (pas de canvas, repli sur le héros statique).

### `NEXT_PUBLIC_3D_MODE=development`

- Canvas rendu, mentions « Aperçu 3D de développement — modèle non définitif » visibles dans la colonne de texte et dans le badge en bas à droite de la scène (desktop) ; sur mobile, la mention de la colonne est visible.
- Modèle de développement revu pour représenter la BMA Fighter 125 (face avant à signature en X, pare-brise haut, tabliers olive, lettrage FIGHTER, pneus crampons, porte-bagages, béquille) ; contrôle visuel du modèle assemblé au chapitre 07 effectué après reconstruction.
- Chapitres 1, 2, 4 et 7 : textes et annotations (CHÂSSIS, MOTEUR, TRANSMISSION ; PANNEAU LATÉRAL DROIT, CARROSSERIE AVANT ; révélation finale) correctement mis à jour.
- Mobile 390×844 : le canvas occupe la zone inférieure sans débordement horizontal.
- Aucune erreur console ; seule la mention de dépréciation interne `THREE.Clock` (React Three Fiber / Three.js) apparaît.
- Repli `WebGLFallback` non déclenché en usage normal ; le repli mouvement réduit a été vérifié.

## 8. Non vérifié / limites

- **Envoi SMTP réel** : non testé (aucun identifiant SMTP disponible). Le chemin `502` (échec SMTP après configuration) n'a pas été exercé. À valider après configuration : réception, `Reply-To`, accents, pièces jointes non supportées (hors périmètre).
- **Lighthouse / Core Web Vitals** : non mesurés. Les cibles et seuils restent à établir lors du déploiement réel.
- **Navigateurs** : tests effectués uniquement sur Chrome (bureau + émulation mobile). Firefox, Safari/iOS et appareils physiques non testés.
- **Test automatisé** : pas de suite de tests unitaires/E2E (Playwright, Vitest) dans le dépôt ; les vérifications ont été manuelles et par appels HTTP.
- **Mode `NEXT_PUBLIC_3D_MODE=official`** : non testé avec un GLB réel car aucun GLB officiel n'est fourni ; la logique de repli sur `photo` en l'absence de `model3D` officiel est en place.
- **Accessibilité formelle** : vérifications manuelles (focus, clavier, ARIA, contrastes visuels) sans audit RGAA/WCAG complet ni lecteur d'écran.
- **Docker** : le `Dockerfile` a été mis à jour (build args, utilisateur non root) mais l'image n'a pas été construite dans cet environnement ; à tester sur la machine cible.
- **Contenus légaux** : mentions légales et politique de confidentialité à faire valider ; l'hébergeur et le directeur de publication restent à compléter (voir `docs/MISSING_ASSETS.md`).

## 9. Synthèse

Le build de production en mode `photo` est fonctionnel sur les parcours testés (desktop, mobile, mouvement réduit), avec SEO technique, en-têtes de sécurité, gestion des erreurs 404 et protections du formulaire de contact vérifiés. Le mode 3D de développement est fonctionnel et clairement étiqueté. Les points bloquants avant mise en ligne sont : configuration et test SMTP réel, complétion des mentions légales, validation des contenus par BMA, et éventuellement fourniture des actifs officiels (logo, GLB, fiches PDF, coloris).
