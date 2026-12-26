import { z } from "zod";
import { contactSubjects } from "@/config/site";

export const CONTACT_LIMITS = {
  nameMin: 2,
  nameMax: 100,
  phoneMin: 6,
  phoneMax: 30,
  messageMin: 10,
  messageMax: 3000,
} as const;

const noHeaderBreakers = (value: string) => !/[\r\n\u0000-\u001f\u007f]/.test(value);

export const contactSchema = z
  .object({
    name: z
      .string({ error: "Veuillez indiquer votre nom et prénom." })
      .trim()
      .min(CONTACT_LIMITS.nameMin, "Veuillez indiquer votre nom et prénom.")
      .max(CONTACT_LIMITS.nameMax, "Le nom est trop long.")
      .refine(noHeaderBreakers, "Le nom contient des caractères non autorisés."),
    phone: z
      .string({ error: "Veuillez indiquer un numéro de téléphone valide." })
      .trim()
      .min(CONTACT_LIMITS.phoneMin, "Veuillez indiquer un numéro de téléphone valide.")
      .max(CONTACT_LIMITS.phoneMax, "Le numéro de téléphone est trop long.")
      .regex(/^[0-9+().\s-]+$/, "Le numéro de téléphone contient des caractères non autorisés.")
      .refine((value) => {
        const digits = value.replace(/\D/g, "");
        return digits.length >= 6 && digits.length <= 15;
      }, "Veuillez indiquer un numéro de téléphone valide."),
    email: z
      .string({ error: "Veuillez indiquer une adresse e-mail valide." })
      .trim()
      .max(254, "L’adresse e-mail est trop longue.")
      .refine(noHeaderBreakers, "L’adresse e-mail contient des caractères non autorisés.")
      .pipe(z.email("Veuillez indiquer une adresse e-mail valide.")),
    model: z
      .string()
      .trim()
      .max(100, "Le modèle sélectionné est invalide.")
      .refine(noHeaderBreakers, "Le modèle sélectionné est invalide.")
      .optional()
      .default(""),
    subject: z.enum(contactSubjects, {
      message: "Veuillez choisir un sujet.",
    }),
    message: z
      .string({ error: "Veuillez rédiger votre message (10 caractères minimum)." })
      .trim()
      .min(CONTACT_LIMITS.messageMin, "Votre message doit contenir au moins 10 caractères.")
      .max(CONTACT_LIMITS.messageMax, "Votre message est trop long (3000 caractères maximum)."),
    consent: z.union([z.literal(true), z.literal("true").transform(() => true as const)], {
      message: "Veuillez accepter le traitement de vos informations.",
    }),
    website: z
      .string({ error: "Le champ technique est invalide." })
      .max(200, "Le champ technique est invalide.")
      .optional()
      .default(""),
  })
  .strict();

export type ContactInput = z.infer<typeof contactSchema>;

/** Nettoie un texte destiné au corps d'un e-mail (retire les caractères de contrôle). */
export function sanitizeMultiline(value: string): string {
  return value
    .replace(/\r\n/g, "\n")
    .replace(/\r/g, "\n")
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

/** Nettoie une valeur destinée à un en-tête e-mail : aucun saut de ligne possible. */
export function sanitizeHeaderValue(value: string): string {
  return value.replace(/[\r\n\u0000-\u001f\u007f]+/g, " ").trim();
}

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
