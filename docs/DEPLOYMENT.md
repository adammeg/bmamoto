# Déploiement

Le site est une application Next.js 16, sans base de données ni service externe hormis un serveur SMTP pour le formulaire de contact. Il peut être déployé sur Vercel avec son intégration Next.js, ou sur un VPS (Node.js + Nginx + HTTPS) et via Docker avec la sortie **`standalone`**.

## Déploiement sur Vercel

Importer le dépôt Git et vérifier **Settings → Build and Deployment** :

| Réglage | Valeur |
| --- | --- |
| Framework Preset | `Next.js` |
| Root Directory | Racine du dépôt contenant `package.json` (laisser vide si le dépôt correspond à ce projet) |
| Build Command | `npm run build` |
| Output Directory | Valeur par défaut de Next.js ; désactiver l'override |
| Install Command | Valeur par défaut détectée par Vercel |

Le fichier `vercel.json` impose le framework Next.js, la commande de build et la sortie par défaut. La racine du projet reste un réglage du tableau de bord : ne pas sélectionner `src`, `public` ou `.next/standalone`.

Dans **Settings → Environment Variables**, définir `NEXT_PUBLIC_SITE_URL=https://bmamoto.vercel.app` tant que cette adresse est le domaine public principal, puis les variables SMTP de la section 2 pour activer le formulaire. L'absence de SMTP n'empêche pas l'accueil de s'afficher. Les variables de `.env.example` ne sont pas importées automatiquement par Vercel.

Pousser les changements sur la branche de production connectée à Vercel et vérifier que le nouveau déploiement atteint le statut **Ready**. Après une modification des réglages ou des variables, lancer un nouveau déploiement. Dans **Settings → Domains**, vérifier que `bmamoto.vercel.app` est associé au bon projet et à son environnement de production.

### Erreur Vercel `404 NOT_FOUND`

Cette erreur indique que Vercel ne trouve pas de ressource correspondant à l'URL. L'accueil existe dans `src/app/page.tsx` ; la page 404 de l'application affiche « Cette page a pris la route. ».

1. Ouvrir l'URL unique du dernier déploiement **Ready** et tester `/` et `/motos` directement.
2. Si ces pages fonctionnent sur l'URL unique mais pas sur le domaine principal, vérifier l'association du domaine au déploiement de production.
3. Si les deux URLs échouent, vérifier les réglages ci-dessus et les logs de build : ils doivent montrer un build Next.js et la route `/`. Vérifier aussi les ressources du déploiement.
4. Redéployer après correction et tester de nouveau les deux URLs.

Référence : [diagnostic officiel Vercel de NOT_FOUND](https://vercel.com/docs/errors/not_found).

## 1. Prérequis

- Node.js **20.9+** (développé et validé avec Node 26 ; l'image Docker utilise Node 22 LTS).
- npm.
- Un nom de domaine pointant vers le serveur (ex. `bmamoto.tn`).
- Un compte SMTP (hébergeur e-mail ou service transactionnel) avec adresse expéditrice autorisée.
- Pour HTTPS : Certbot (Let's Encrypt) ou un certificat existant.

## 2. Variables d'environnement

Copier `.env.example` vers `.env` (ou `.env.local` en développement) et renseigner les valeurs.

### Variables publiques — inlinées au build

| Variable | Défaut | Rôle |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | `https://bmamoto.tn` | URL canonique (métadonnées, sitemap, robots, JSON-LD) |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | `21628483004` | Numéro WhatsApp (chiffres uniquement) |
| `NEXT_PUBLIC_SHOW_AGENCY_CREDIT` | `true` | `false` masque le crédit Dynamis Solution dans le footer |
| `NEXT_PUBLIC_3D_MODE` | `photo` | `photo`, `development` ou `official` (voir `docs/3D_ASSET_GUIDE.md`) |

Toute modification de ces variables nécessite un **nouveau build**. Pour Docker, les transmettre en `--build-arg`.

`NEXT_PUBLIC_BUILD_YEAR` est définie automatiquement par `next.config.ts` au build ; le footer affiche l'année réelle côté client.

### Variables serveur — fournies à l'exécution

| Variable | Exemple | Rôle |
| --- | --- | --- |
| `SMTP_HOST` | `smtp.example.tn` | Serveur SMTP |
| `SMTP_PORT` | `587` | Port SMTP (`465` avec `SMTP_SECURE=true`, `587` avec `false`) |
| `SMTP_SECURE` | `false` | `true` = TLS implicite |
| `SMTP_USER` | `no-reply@bmamoto.tn` | Identifiant SMTP (optionnel si le serveur n'exige pas d'authentification) |
| `SMTP_PASSWORD` | `********` | Mot de passe SMTP |
| `SMTP_FROM` | `no-reply@bmamoto.tn` | Expéditeur (adresse e-mail simple, sans chevrons) |
| `CONTACT_EMAIL` | `contact@bmamoto.tn` | Destinataire des demandes |

Sans configuration SMTP complète, l'API répond `503` avec un message français et le formulaire n'affiche jamais de succès. Les erreurs d'envoi sont journalisées côté serveur (`[contact] …`) sans exposer de détail sensible.

## 3. Déploiement natif sur VPS (systemd + Nginx)

```bash
# Sur le serveur, dans /var/www/bmamoto (ou /opt/bmamoto)
npm ci
npm run build
```

Structure de sortie : `.next/standalone` contient un serveur Node autonome. Pour exécuter la sortie standalone hors Docker, copier les actifs statiques à côté du serveur :

```bash
rm -rf .next/standalone/public .next/standalone/.next/static
cp -r public .next/standalone/public
mkdir -p .next/standalone/.next
cp -r .next/static .next/standalone/.next/static
```

Lancer le serveur :

```bash
PORT=3000 HOSTNAME=127.0.0.1 node .next/standalone/server.js
```

Exemple d'unité systemd (`/etc/systemd/system/bmamoto.service`) — adapter `User`, `WorkingDirectory` et `EnvironmentFile` :

```ini
[Unit]
Description=BMA Motos (Next.js standalone)
After=network.target

[Service]
Type=simple
User=www-data
WorkingDirectory=/var/www/bmamoto/.next/standalone
Environment=NODE_ENV=production
Environment=PORT=3000
Environment=HOSTNAME=127.0.0.1
EnvironmentFile=/var/www/bmamoto/.env
ExecStart=/usr/bin/node server.js
Restart=always
RestartSec=5

[Install]
WantedBy=multi-user.target
```

```bash
sudo systemctl daemon-reload
sudo systemctl enable --now bmamoto
sudo systemctl status bmamoto
```

Alternative sans copie : `npm run build && npm run start` (serveur `next start`). La sortie standalone est néanmoins recommandée (empreinte mémoire et dépendances réduites).

## 4. Docker

Le `Dockerfile` est multi-étapes (deps → build → runner), tourne avec l'utilisateur non root `nextjs`, et copie `public`, `.next/standalone` et `.next/static`.

```bash
docker build -t bma-motos \
  --build-arg NEXT_PUBLIC_SITE_URL=https://bmamoto.tn \
  --build-arg NEXT_PUBLIC_WHATSAPP_NUMBER=21628483004 \
  --build-arg NEXT_PUBLIC_SHOW_AGENCY_CREDIT=true \
  --build-arg NEXT_PUBLIC_3D_MODE=photo \
  .

docker run -d --name bma-motos --restart unless-stopped \
  --env-file .env \
  -p 127.0.0.1:3000:3000 \
  bma-motos
```

- Les variables `NEXT_PUBLIC_*` sont des **arguments de build** (pas seulement d'exécution).
- Les variables SMTP sont lues à l'exécution via `--env-file .env`.
- Exemple `docker-compose.yml` :

```yaml
services:
  web:
    build:
      context: .
      args:
        NEXT_PUBLIC_SITE_URL: https://bmamoto.tn
        NEXT_PUBLIC_WHATSAPP_NUMBER: "21628483004"
        NEXT_PUBLIC_SHOW_AGENCY_CREDIT: "true"
        NEXT_PUBLIC_3D_MODE: photo
    env_file: .env
    restart: unless-stopped
    ports:
      - "127.0.0.1:3000:3000"
```

Le port n'est exposé que sur `127.0.0.1` : Nginx reste le seul point d'entrée public.

## 5. Reverse proxy Nginx et HTTPS

Remplacer `bmamoto.tn` par le domaine réel.

```nginx
server {
    listen 80;
    listen [::]:80;
    server_name bmamoto.tn www.bmamoto.tn;

    location /.well-known/acme-challenge/ { root /var/www/certbot; }
    location / { return 301 https://bmamoto.tn$request_uri; }
}

server {
    listen 443 ssl http2;
    listen [::]:443 ssl http2;
    server_name bmamoto.tn;

    ssl_certificate     /etc/letsencrypt/live/bmamoto.tn/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/bmamoto.tn/privkey.pem;
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_prefer_server_ciphers off;

    # Le formulaire limite déjà le corps à 20 Ko ; marge de sécurité.
    client_max_body_size 24k;

    location /_next/static/ {
        proxy_pass http://127.0.0.1:3000;
        proxy_set_header Host $host;
        add_header Cache-Control "public, max-age=31536000, immutable";
    }

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        # Écraser l'en-tête client pour empêcher l'usurpation de l'IP utilisée
        # par la limitation de débit du formulaire.
        proxy_set_header X-Forwarded-For $remote_addr;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_read_timeout 60s;
    }
}
```

Puis :

```bash
sudo nginx -t && sudo systemctl reload nginx
sudo certbot --nginx -d bmamoto.tn -d www.bmamoto.tn
```

La limitation de débit du formulaire lit `X-Forwarded-For` (première valeur), puis `X-Real-IP`. Sans reverse proxy maîtrisé, un client pourrait falsifier ces en-têtes ; derrière Nginx, les écraser comme ci-dessus.

## 6. Vérifications après déploiement

```bash
curl -I https://bmamoto.tn/
curl -s https://bmamoto.tn/robots.txt
curl -s https://bmamoto.tn/sitemap.xml | head -30
```

Contrôler :

- `/` répond `200`, redirection HTTP → HTTPS active.
- En-têtes présents : `Content-Security-Policy`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy` ; pas de `X-Powered-By`.
- `robots.txt` contient `Host` et `Sitemap` avec le domaine de production ; le sitemap liste les URLs publiques (`/`, `/motos`, les deux fiches, `/a-propos`, `/contact`, pages légales) sans `/api/`.
- Une URL inconnue (`/page-inexistante`, `/motos/inconnu`) renvoie bien un HTTP `404` avec la page française et `noindex`.
- Envoi réel d'un message via `/contact` : réception dans la boîte `CONTACT_EMAIL`, `Reply-To` fonctionnel, message de succès affiché **après** confirmation SMTP.
- Erreurs françaises propres si le formulaire est incomplet, trop gros ou soumis trop souvent.
- Console navigateur sans erreur (hors éventuelle mention de dépréciation `THREE.Clock` en mode 3D).
- Vérifier les pages légales (coordonnées de l'hébergeur, directeur de publication, identifiants) avant mise en ligne — voir `docs/MISSING_ASSETS.md`.

## 7. SMTP : recommandations

- Port `587` + `SMTP_SECURE=false` (STARTTLS) ou `465` + `SMTP_SECURE=true` (TLS implicite).
- Utiliser une adresse `SMTP_FROM` autorisée par le fournisseur (SPF/DKIM/DMARC configurés sur le domaine pour éviter le classement en spam).
- `CONTACT_EMAIL` peut être une boîte partagée ; `Reply-To` est automatiquement l'adresse saisie par le visiteur.
- Tester après chaque changement de mot de passe ou de fournisseur.
- La limitation de débit (5 envois / 15 min / IP) est stockée **en mémoire** : elle se réinitialise au redémarrage du serveur et n'est pas partagée entre plusieurs instances. Pour un déploiement multi-instances, remplacer `src/lib/rate-limit.ts` par un stockage partagé (Redis, etc.).
- Ne jamais committer `.env` ni les identifiants SMTP.

## 8. Mise à jour et rollback

1. Sauvegarder `.env` et la version précédente du build (ou de l'image Docker).
2. Récupérer les sources, `npm ci`, relancer les vérifications (`npx tsc --noEmit`, `npm run lint`, `npm run build`).
3. Redémarrer le service (`sudo systemctl restart bmamoto`) ou recréer le conteneur.
4. Vérifier les points de la section 6.

En cas de problème : redémarrer l'image/le build précédent, puis investiguer les journaux (`journalctl -u bmamoto -f` ou `docker logs bma-motos`).

## 9. Checklist avant mise en production

- [ ] `NEXT_PUBLIC_SITE_URL` = domaine réel, build reconstruit.
- [ ] `NEXT_PUBLIC_3D_MODE=photo` (ou `official` uniquement après validation du GLB officiel).
- [ ] Identifiants SMTP configurés et test réel d'envoi/réception concluant.
- [ ] Mentions légales complétées (hébergeur, directeur de publication, identifiants légaux) et relues.
- [ ] Politique de confidentialité validée (durées de conservation, contact pour l'exercice des droits).
- [ ] Visuels et actifs officiels fournis/validés (`docs/MISSING_ASSETS.md`).
- [ ] HTTPS actif, HSTS éventuel ajouté au niveau Nginx si souhaité.
- [ ] Sauvegardes des sources et du `.env` en lieu sûr.
