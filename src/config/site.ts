const rawSiteUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim() || "https://bmamoto.tn";
const rawWhatsApp = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER?.trim() || "21628483004";
const showAgencyCredit = process.env.NEXT_PUBLIC_SHOW_AGENCY_CREDIT !== "false";

export const site = {
  name: "BMA Motos",
  fullName: "Best Moto Advanced",
  company: "MA Bécane Trading",
  legalName: "MA Bécane Trading — BMA Motos",
  country: "Tunisie",
  url: rawSiteUrl.replace(/\/+$/, ""),
  locale: "fr_TN",
  language: "fr",
  street: "N° 7, Avenue Taïeb Mhiri, Résidence Al Sadaqa",
  city: "Le Bardo 2000",
  countryName: "Tunisie",
  address: "N° 7, Avenue Taïeb Mhiri, Résidence Al Sadaqa, Le Bardo 2000, Tunisie",
  phone: "+216 28 483 004",
  phoneHref: "tel:+21628483004",
  whatsapp: rawWhatsApp.replace(/\D/g, ""),
  facebook: "https://www.facebook.com/p/BMA-Motos-61575947168283/",
  mabecaneTrading: "https://mabecane-trading.tn/",
  mapsUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    "N° 7, Avenue Taïeb Mhiri, Résidence Al Sadaqa, Le Bardo 2000, Tunisie",
  )}`,
  agency: {
    name: "Dynamis Solution",
    url: "https://dynamissolution.tn/",
    visible: showAgencyCredit,
  },
} as const;

export const navigation = [
  { label: "Accueil", href: "/" },
  { label: "Notre gamme", href: "/motos" },
  { label: "À propos", href: "/a-propos" },
  { label: "Contact", href: "/contact" },
] as const;

export const primaryCta = {
  label: "Découvrir la gamme",
  href: "/motos",
} as const;

export const legalPages = [
  { label: "Mentions légales", href: "/mentions-legales" },
  { label: "Politique de confidentialité", href: "/politique-de-confidentialite" },
] as const;

export const socialLinks = [
  { label: "Facebook — BMA Motos", href: site.facebook },
  { label: "MA Bécane Trading", href: site.mabecaneTrading },
] as const;

export const breakpoints = {
  sm: 640,
  md: 768,
  lg: 1024,
  xl: 1280,
} as const;

export const contactSubjects = [
  "Informations sur une moto",
  "Disponibilité d'un modèle",
  "Informations sur les revendeurs",
  "Partenariat commercial",
  "Service après-vente",
  "Autre demande",
] as const;

export type ContactSubject = (typeof contactSubjects)[number];

export const sectionIds = {
  experience: "experience",
  gamme: "gamme",
  technologie: "technologie",
  marque: "marque",
  contact: "contact",
} as const;
