import type { Metadata } from "next";
import { motorcycles } from "@/data/motorcycles";
import {
  specGroupLabels,
  type DesignDetail,
  type KeyHighlight,
  type Motorcycle,
  type PublishedMotorcycle,
  type SpecGroupId,
} from "@/types/motorcycle";

export function getPublishedMotorcycles(): PublishedMotorcycle[] {
  return motorcycles.filter(
    (motorcycle): motorcycle is PublishedMotorcycle =>
      motorcycle.publicationStatus === "published",
  );
}

export function getFeaturedMotorcycles(): PublishedMotorcycle[] {
  return getPublishedMotorcycles().filter((motorcycle) => motorcycle.featured);
}

export function getMotorcycleBySlug(slug: string): PublishedMotorcycle | undefined {
  return getPublishedMotorcycles().find((motorcycle) => motorcycle.slug === slug);
}

export function getRelatedMotorcycles(slug: string): PublishedMotorcycle[] {
  return getPublishedMotorcycles().filter((motorcycle) => motorcycle.slug !== slug);
}

/** Ne retourne que les groupes et valeurs approuvés (jamais les provisoires). */
export function getApprovedSpecifications(motorcycle: Motorcycle): Array<{
  id: SpecGroupId;
  label: string;
  items: Array<{ label: string; value: string }>;
}> {
  return motorcycle.specifications
    .map((group) => ({
      id: group.id,
      label: specGroupLabels[group.id],
      items: group.items
        .filter((item) => item.value.status === "approved")
        .map((item) => ({ label: item.label, value: item.value.value })),
    }))
    .filter((group) => group.items.length > 0);
}

export function getApprovedKeyHighlights(motorcycle: Motorcycle): Array<{
  label: string;
  value: string;
}> {
  return motorcycle.keyHighlights
    .filter((highlight) => highlight.value.status === "approved")
    .map((highlight) => ({ label: highlight.label, value: highlight.value.value }));
}

export function getApprovedDesignDetails(motorcycle: Motorcycle): DesignDetail[] {
  return motorcycle.designDetails.filter((detail) => detail.status === "approved");
}

/** Les coloris ne sont affichés que s'ils sont officiellement confirmés. */
export function getApprovedColours(motorcycle: Motorcycle) {
  return motorcycle.colours.filter((colour) => colour.status === "approved");
}

/** Galerie : uniquement des images réellement présentes dans le dépôt. */
export function getGalleryImages(motorcycle: Motorcycle) {
  return motorcycle.gallery;
}

export function getWhatsAppModelMessage(motorcycle: Motorcycle): string {
  return `Bonjour BMA Motos, je souhaite obtenir plus d'informations concernant la ${motorcycle.name}.`;
}

export function getProductMetadata(motorcycle: Motorcycle): Metadata {
  const ogImage = motorcycle.seo.ogImage ?? motorcycle.heroImage ?? undefined;
  return {
    title: { absolute: motorcycle.seo.title },
    description: motorcycle.seo.description,
    alternates: { canonical: `/motos/${motorcycle.slug}` },
    openGraph: {
      type: "website",
      locale: "fr_TN",
      siteName: "BMA Motos",
      title: motorcycle.seo.title,
      description: motorcycle.seo.description,
      url: `/motos/${motorcycle.slug}`,
      images: ogImage
        ? [{ url: ogImage, width: 1200, height: 630, alt: motorcycle.name }]
        : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: motorcycle.seo.title,
      description: motorcycle.seo.description,
      images: ogImage ? [ogImage] : undefined,
    },
  };
}

export function getAllModelNames(): string[] {
  return getPublishedMotorcycles().map((motorcycle) => motorcycle.name);
}

export type { KeyHighlight };
