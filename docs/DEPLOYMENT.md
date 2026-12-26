# Déploiement

## Docker

```bash
docker build -t bma-motos .
docker run --env-file .env -p 3000:3000 bma-motos
```

## VPS Ubuntu

```bash
npm ci
npm run build
npm start
```

Le formulaire nécessite les variables SMTP du fichier `.env.example`.

## Reverse proxy

```nginx
server {
  listen 80;
  server_name bmamoto.tn;

  location / {
    proxy_pass http://127.0.0.1:3000;
    proxy_set_header Host $host;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
  }
}
```

Configurer ensuite HTTPS avec Certbot ou un autre gestionnaire de certificats.
