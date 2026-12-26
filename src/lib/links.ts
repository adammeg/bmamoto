import { site } from "@/config/site";

/** Construit un lien WhatsApp avec message pré-rempli (numéro sans « + »). */
export function buildWhatsAppUrl(message: string): string {
  return `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(message)}`;
}

/** Construit un lien vers la page contact avec modèle et sujet présélectionnés. */
export function buildContactUrl(options: { model?: string; subject?: string } = {}): string {
  const params = new URLSearchParams();
  if (options.model) params.set("model", options.model);
  if (options.subject) params.set("subject", options.subject);
  const query = params.toString();
  return query ? `/contact?${query}` : "/contact";
}

export function buildProductContactUrl(modelName: string): string {
  return buildContactUrl({ model: modelName, subject: "Informations sur une moto" });
}

export function buildProductWhatsAppUrl(modelName: string): string {
  return buildWhatsAppUrl(
    `Bonjour BMA Motos, je souhaite obtenir plus d'informations concernant la ${modelName}.`,
  );
}
