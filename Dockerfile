# syntax=docker/dockerfile:1

FROM node:22-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

FROM node:22-alpine AS builder
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1

# Variables publiques inlinées par Next.js pendant le build.
ARG NEXT_PUBLIC_SITE_URL=https://bmamoto.tn
ARG NEXT_PUBLIC_WHATSAPP_NUMBER=21628483004
ARG NEXT_PUBLIC_SHOW_AGENCY_CREDIT=true
ARG NEXT_PUBLIC_3D_MODE=photo
ENV NEXT_PUBLIC_SITE_URL=$NEXT_PUBLIC_SITE_URL \
    NEXT_PUBLIC_WHATSAPP_NUMBER=$NEXT_PUBLIC_WHATSAPP_NUMBER \
    NEXT_PUBLIC_SHOW_AGENCY_CREDIT=$NEXT_PUBLIC_SHOW_AGENCY_CREDIT \
    NEXT_PUBLIC_3D_MODE=$NEXT_PUBLIC_3D_MODE

COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production \
    PORT=3000 \
    HOSTNAME=0.0.0.0 \
    NEXT_TELEMETRY_DISABLED=1

RUN addgroup -S nodejs -g 1001 && adduser -S nextjs -u 1001

COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs
EXPOSE 3000

# Les variables SMTP et CONTACT_EMAIL sont fournies à l'exécution (--env-file).
CMD ["node", "server.js"]
