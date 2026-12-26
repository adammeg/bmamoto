# BMA Motos

Site officiel Next.js de BMA Motos — Best Moto Advanced.

## Développement

```bash
npm install
npm run dev
```

## Vérifications

```bash
npx tsc --noEmit
npm run lint
npm run build
```

## Production

```bash
npm ci
npm run build
npm start
```

Pour Docker :

```bash
docker build -t bma-motos .
docker run --env-file .env -p 3000:3000 bma-motos
```

Voir `docs/DEPLOYMENT.md`, `docs/PRODUCT_DATA_GUIDE.md` et `docs/3D_ASSET_GUIDE.md`.
