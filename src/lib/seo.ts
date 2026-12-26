import { site } from "@/config/site";
import { getApprovedSpecifications } from "@/lib/motorcycles";
import type { Motorcycle } from "@/types/motorcycle";

type JsonLd = Record<string, unknown>;

export const organizationId = `${site.url}/#organization`;
export const websiteId = `${site.url}/#website`;

export function organizationJsonLd(): JsonLd {
  return {
    "@type": "Organization",
    "@id": organizationId,
    name: site.name,
    alternateName: site.fullName,
    legalName: site.legalName,
    url: site.url,
    logo: {
      "@type": "ImageObject",
      url: `${site.url}/brand/bma-logo.png`,
      width: 512,
      height: 512,
    },
    description:
      "BMA Motos — Best Moto Advanced : importation et distribution de motos et scooters en Tunisie.",
    telephone: site.phone,
    address: {
      "@type": "PostalAddress",
      streetAddress: site.street,
      addressLocality: "Le Bardo",
      postalCode: "2000",
      addressCountry: "TN",
    },
    areaServed: { "@type": "Country", name: "Tunisie" },
    sameAs: [site.facebook, site.mabecaneTrading],
  };
}

export function localBusinessJsonLd(): JsonLd {
  return {
    "@type": "LocalBusiness",
    "@id": `${site.url}/#localbusiness`,
    name: site.name,
    image: `${site.url}/og/bma-og.jpg`,
    url: site.url,
    telephone: site.phone,
    address: {
      "@type": "PostalAddress",
      streetAddress: site.street,
      addressLocality: "Le Bardo",
      postalCode: "2000",
      addressCountry: "TN",
    },
    parentOrganization: { "@id": organizationId },
    sameAs: [site.facebook],
  };
}

export function websiteJsonLd(): JsonLd {
  return {
    "@type": "WebSite",
    "@id": websiteId,
    url: site.url,
    name: site.name,
    description:
      "Découvrez la gamme de motos et scooters BMA en Tunisie, leurs caractéristiques techniques et contactez notre équipe pour plus d'informations.",
    inLanguage: "fr-TN",
    publisher: { "@id": organizationId },
  };
}

export function graphJsonLd(...nodes: JsonLd[]): JsonLd {
  return {
    "@context": "https://schema.org",
    "@graph": nodes,
  };
}

export function breadcrumbJsonLd(items: Array<{ name: string; path: string }>): JsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: `${site.url}${item.path === "/" ? "" : item.path}`,
    })),
  };
}

/** Fiche produit structurée — sans prix, sans note, sans offre fictive. */
export function productJsonLd(motorcycle: Motorcycle): JsonLd {
  const properties = getApprovedSpecifications(motorcycle).flatMap((group) =>
    group.items.map((item) => ({
      "@type": "PropertyValue",
      name: `${group.label} — ${item.label}`,
      value: item.value,
    })),
  );

  return {
    "@context": "https://schema.org",
    "@type": "Product",
    "@id": `${site.url}/motos/${motorcycle.slug}#product`,
    name: motorcycle.name,
    description: motorcycle.seo.description,
    image: motorcycle.heroImage ? `${site.url}${motorcycle.heroImage}` : undefined,
    url: `${site.url}/motos/${motorcycle.slug}`,
    category: `${motorcycle.category} ${motorcycle.displacement}`,
    brand: { "@type": "Brand", name: site.name },
    additionalProperty: properties,
  };
}

export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
