import { z } from "zod";

export const validationStatusSchema = z.enum(["approved", "provisional", "missing"]);
export type ValidationStatus = z.infer<typeof validationStatusSchema>;

export const validatedTextSchema = z.object({
  value: z.string().min(1),
  status: validationStatusSchema,
  /** Référence interne permettant de tracer l'origine d'une donnée. */
  source: z.string().optional(),
});
export type ValidatedText = z.infer<typeof validatedTextSchema>;

export const imageViewSchema = z.enum([
  "front",
  "rear",
  "left",
  "right",
  "three-quarter",
  "dashboard",
  "lighting",
  "detail",
]);
export type ImageView = z.infer<typeof imageViewSchema>;

export const motorcycleImageSchema = z.object({
  src: z.string().startsWith("/"),
  alt: z.string().min(3),
  view: imageViewSchema,
});
export type MotorcycleImage = z.infer<typeof motorcycleImageSchema>;

export const motorcycleColourSchema = z.object({
  name: z.string().min(1),
  image: z.string().startsWith("/"),
  status: validationStatusSchema,
});
export type MotorcycleColour = z.infer<typeof motorcycleColourSchema>;

export const specGroupIds = [
  "motorisation",
  "transmission",
  "partie-cycle",
  "dimensions",
  "equipements",
] as const;
export type SpecGroupId = (typeof specGroupIds)[number];

export const specGroupLabels: Record<SpecGroupId, string> = {
  motorisation: "Motorisation",
  transmission: "Transmission",
  "partie-cycle": "Partie-cycle",
  dimensions: "Dimensions",
  equipements: "Équipements",
};

export const specItemSchema = z.object({
  label: z.string().min(1),
  value: validatedTextSchema,
});
export type SpecItem = z.infer<typeof specItemSchema>;

export const specGroupSchema = z.object({
  id: z.enum(specGroupIds),
  items: z.array(specItemSchema),
});
export type SpecGroup = z.infer<typeof specGroupSchema>;

export const keyHighlightSchema = z.object({
  label: z.string().min(1),
  value: validatedTextSchema,
});
export type KeyHighlight = z.infer<typeof keyHighlightSchema>;

export const designDetailSchema = z.object({
  title: z.string().min(1),
  description: z.string().min(1),
  status: validationStatusSchema,
});
export type DesignDetail = z.infer<typeof designDetailSchema>;

export const model3DSchema = z.object({
  url: z.string().startsWith("/"),
  mobileUrl: z.string().startsWith("/").optional(),
  status: z.enum(["official", "development"]),
  components: z.array(z.string()).optional(),
  scale: z.number().positive().optional(),
  offset: z.tuple([z.number(), z.number(), z.number()]).optional(),
});
export type Model3DData = z.infer<typeof model3DSchema>;

export const technicalSheetSchema = z.object({
  url: z.string().startsWith("/"),
  label: z.string().min(1).optional(),
});
export type TechnicalSheet = z.infer<typeof technicalSheetSchema>;

export const motorcycleSchema = z.object({
  id: z.string().min(1),
  slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  name: z.string().min(1),
  category: z.enum(["Scooter", "Moto"]),
  displacement: z.string().min(1),
  shortDescription: z.string().min(10),
  description: z.string().min(20),
  heroKicker: z.string().min(1),
  heroTheme: z.enum(["carbon", "paper"]),
  featured: z.boolean(),
  publicationStatus: z.enum(["published", "draft"]),
  heroImage: z.string().startsWith("/").nullable(),
  heroImageAlt: z.string().min(3),
  gallery: z.array(motorcycleImageSchema),
  colours: z.array(motorcycleColourSchema),
  keyHighlights: z.array(keyHighlightSchema),
  specifications: z.array(specGroupSchema),
  designDetails: z.array(designDetailSchema),
  technicalSheet: technicalSheetSchema.nullable(),
  model3D: model3DSchema.nullable(),
  seo: z.object({
    title: z.string().min(5),
    description: z.string().min(20),
    ogImage: z.string().startsWith("/").optional(),
  }),
  sources: z
    .array(
      z.object({
        label: z.string().min(1),
        url: z.string().url(),
      }),
    )
    .optional(),
});
export type Motorcycle = z.infer<typeof motorcycleSchema>;

export type PublishedMotorcycle = Motorcycle & { publicationStatus: "published" };
