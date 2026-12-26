# Actifs et informations manquants

Liste des éléments qui doivent encore être fournis ou validés par BMA Motos / l'éditeur avant une mise en ligne définitive. Les substituts actuellement en place sont fonctionnels mais ne remplacent pas des actifs officiels validés.

## 1. Identité de marque

| Élément | État actuel | À fournir |
| --- | --- | --- |
| Logo officiel BMA Motos (vectoriel) | `public/brand/bma-logo.png` (512×512), `src/app/icon.svg`, `src/app/apple-icon.png` générés par `scripts/generate-brand-assets.py` — **substituts** | Fichiers officiels SVG/AI/EPS + charte d'utilisation ; déclinaisons claire/sombre et favicon |
| Logo officiel « BMA Fighter 125 » / lettrages | Lettrages recréés dans les visuels de développement | Fichiers sources de marque si disponibles |
| Images Open Graph | `public/og/bma-og.jpg`, `fighter-125.jpg`, `tdm-plus-125.jpg` (1200×630) générées à partir des photos disponibles | Validation BMA ou visuels officiels dédiés |
| Liens réseaux sociaux | Facebook BMA Motos + site MA Bécane Trading | Confirmer l'URL officielle de la page Facebook et fournir les autres comptes officiels (Instagram, TikTok, YouTube…) le cas échéant |

## 2. Modèle 3D officiel

| Élément | État actuel | À fournir |
| --- | --- | --- |
| GLB officiel BMA Fighter 125 | Absent (`public/models/fighter-125/` vide, `model3D: null`) | Fichier(s) GLB optimisé(s) avec noms de nœuds conformes à `src/config/mesh-mapping.ts` (voir `docs/3D_ASSET_GUIDE.md`) |
| Version mobile du GLB | Absente | Fichier allégé (recommandé) |
| Validation des décalages éclatés / annotations | Valeurs de développement dans `src/config/assembly.ts` | Contrôle sur le GLB officiel |
| Mode production | `photo` | Décision BMA de passer à `NEXT_PUBLIC_3D_MODE=official` après validation du GLB |

Le mode `development` actuel affiche un modèle procédural inspiré des photos de la Fighter 125, avec mention obligatoire « Aperçu 3D de développement — modèle non définitif ». Il ne doit pas être utilisé en production.

## 3. Photos et fiches produits

| Élément | État actuel | À fournir |
| --- | --- | --- |
| Photos BMA Fighter 125 | 11 visuels publiés (3 détourés + 8 détails) dans `public/images/fighter-125/`, issus des éléments fournis | Confirmation des droits d'utilisation ; éventuels visuels officiels haute résolution supplémentaires |
| Photos BMA TDM+ 125 | 3 visuels publiés dans `public/images/tdm-plus-125/` | Confirmation des droits ; photos officielles complémentaires (vues, détails) si disponibles |
| Fiche technique PDF Fighter 125 | `technicalSheet: null` | PDF officiel approuvé par BMA + libellé ; à placer dans `public/` (ex. `public/docs/…`) et référencer |
| Fiche technique PDF TDM+ 125 | `technicalSheet: null` | Idem |
| Coloris officiels Fighter 125 | 4 entrées `provisional` non affichées (Noir, Rouge, Or, Jaune) | Confirmation officielle des noms de coloris et des photos associées avant passage en `approved` |
| Coloris officiels TDM+ 125 | `colours: []` | Liste officielle et photos par coloris |
| Autres modèles de la gamme | Seuls Fighter 125 et TDM+ 125 sont publiés | Données et visuels officiels de tout autre modèle à ajouter |

## 4. Informations légales et entreprise

| Élément | État actuel | À fournir |
| --- | --- | --- |
| Hébergeur du site | Mentions légales : « dénomination, adresse et coordonnées de l'hébergeur à compléter » | Raison sociale, adresse, téléphone/site de l'hébergeur |
| Directeur de la publication | Désigné comme « représentant légal de MA Bécane Trading » | Nom et coordonnées si la loi applicable exige une identification nominative |
| Identifiants légaux | Non renseignés | Matricule fiscal, registre de commerce (RNE), forme juridique, capital social le cas échéant |
| Contact données personnelles | Renvoi au formulaire et au téléphone | Adresse e-mail dédiée (ex. `contact@…` ou `dpo@…`) et procédure de traitement des demandes |
| Durées de conservation | Formulation générale | Durée précise à valider avec le conseil juridique |
| Validation juridique | Textes rédigés en décembre 2026 | Relecture et validation par un juriste / l'éditeur avant mise en ligne |
| Adresse et coordonnées | `N° 7, Avenue Taïeb Mhiri, Résidence Al Sadaqa, Le Bardo 2000, Tunisie`, `+216 28 483 004` | Confirmation que ces coordonnées sont bien celles à publier |

## 5. Configuration technique

| Élément | État actuel | À fournir |
| --- | --- | --- |
| Identifiants SMTP | Non configurés (formulaire en 503) | `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASSWORD`, `SMTP_FROM`, `CONTACT_EMAIL` + test réel d'envoi/réception |
| Numéro WhatsApp | `21628483004` (valeur par défaut dans le code et `.env.example`) | Confirmation du numéro officiel |
| URL du site | `https://bmamoto.tn` par défaut | Confirmation du domaine définitif (et redirection `www`) |
| Crédit agence | Affiché (`NEXT_PUBLIC_SHOW_AGENCY_CREDIT=true`) | Confirmer le maintien ou masquer avec `false` |
| Accès analytics / Search Console | Aucun outil de mesure intégré | Décision de BMA ; rien n'est installé à ce jour (pas de cookie tiers) |

## 6. Contenus à confirmer

- Toutes les caractéristiques `provisional` listées dans `docs/PROVISIONAL_SPECS.md` (Fighter 125) : type de moteur, démarrage, transmission, roues, freinage, éclairage, tableau de bord, connectivité.
- Les prix, disponibilités, conditions de garantie et réseau de revendeurs ne sont pas publiés faute de données officielles ; les ajouter uniquement après confirmation.
- Toute statistique, date de fondation, certification ou distinction ne doit pas être ajoutée sans source officielle.
