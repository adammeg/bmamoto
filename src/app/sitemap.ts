import type { MetadataRoute } from "next";
import { site } from "@/config/site";
import { getPublishedMotorcycles } from "@/lib/motorcycles";

/**
 * Plan du site. Aucune date `lastModified` n'est inventée : les pages étant
 * générées à partir de données versionnées, leur date réelle n'est pas
 * exposée sans source fiable.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes: Array<{ path: string; priority: number; changeFrequency: "monthly" }> = [
    { path: "/", priority: 1, changeFrequency: "monthly" },
    { path: "/motos", priority: 0.9, changeFrequency: "monthly" },
    { path: "/a-propos", priority: 0.6, changeFrequency: "monthly" },
    { path: "/contact", priority: 0.7, changeFrequency: "monthly" },
    { path: "/mentions-legales", priority: 0.2, changeFrequency: "monthly" },
    { path: "/politique-de-confidentialite", priority: 0.2, changeFrequency: "monthly" },
  ];

  return [
    ...staticRoutes.map((route) => ({
      url: `${site.url}${route.path === "/" ? "" : route.path}`,
      changeFrequency: route.changeFrequency,
      priority: route.priority,
    })),
    ...getPublishedMotorcycles().map((motorcycle) => ({
      url: `${site.url}/motos/${motorcycle.slug}`,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
  ];
}
