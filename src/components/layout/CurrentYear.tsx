"use client";

import { useSyncExternalStore } from "react";

/**
 * Année dynamique du pied de page.
 *
 * - Côté serveur / prerender : année de build fournie par `NEXT_PUBLIC_BUILD_YEAR`
 *   (définie dans next.config.ts). Aucune lecture d'heure courante pendant le
 *   prerender, conformément à `cacheComponents`.
 * - Côté client après hydratation : année réellement en cours, recalculée à
 *   chaque rendu (donc toujours exacte même sans reconstruction du site).
 */
const BUILD_YEAR = process.env.NEXT_PUBLIC_BUILD_YEAR ?? "";

function subscribe(): () => void {
  return () => undefined;
}

function getClientYear(): string {
  return String(new Date().getFullYear());
}

function getServerYear(): string {
  return BUILD_YEAR;
}

export default function CurrentYear() {
  const year = useSyncExternalStore(subscribe, getClientYear, getServerYear);
  return <span>{year}</span>;
}
