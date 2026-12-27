import { z } from 'zod';

export const hexColorSchema = z.string().regex(/^#[0-9a-fA-F]{6}$/, 'Debe ser un color hex #RRGGBB');

export const themeTokensSchema = z.object({
  colors: z.object({
    background: hexColorSchema,
    surface: hexColorSchema,
    primary: hexColorSchema,
    accent: hexColorSchema,
    success: hexColorSchema,
    text: hexColorSchema,
    primaryDark: hexColorSchema.optional(),
    textMuted: hexColorSchema.optional(),
  }),
  radius: z.string().min(1),
  font: z.object({
    headings: z.string().min(1),
    body: z.string().min(1),
  }),
});

export type ThemeTokens = z.output<typeof themeTokensSchema>;

export const heroSchema = z.object({
  title: z.string().min(1).max(120),
  subtitle: z.string().max(240).optional(),
  ctaLabel: z.string().min(1).max(40),
  ctaHref: z.string().min(1).max(120),
});

export const servicesGridSchema = z.object({
  heading: z.string().min(1).max(80).optional(),
  serviceIds: z.array(z.uuid()).min(1),
});

export const beforeAfterSchema = z.object({
  beforeImageUrl: z.url(),
  afterImageUrl: z.url(),
  caption: z.string().max(160).optional(),
});

export const pricingCardsSchema = z.object({
  cards: z
    .array(
      z.object({
        name: z.string().min(1).max(60),
        price: z.string().min(1).max(40),
        duration: z.string().min(1).max(40),
        features: z.array(z.string().min(1)).min(1),
        highlight: z.boolean().optional(),
      }),
    )
    .min(1),
});

export const testimonialsSchema = z.object({
  items: z
    .array(
      z.object({
        author: z.string().min(1).max(60),
        text: z.string().min(1).max(400),
        rating: z.int().min(1).max(5),
      }),
    )
    .min(1),
});

export const faqSchema = z.object({
  items: z
    .array(
      z.object({
        question: z.string().min(1).max(160),
        answer: z.string().min(1).max(600),
      }),
    )
    .min(1),
});

export const ctaBannerSchema = z.object({
  title: z.string().min(1).max(120),
  subtitle: z.string().max(240).optional(),
  buttonLabel: z.string().min(1).max(40),
  buttonHref: z.string().min(1).max(120),
});

export const blockSchemas = {
  hero: heroSchema,
  services_grid: servicesGridSchema,
  before_after: beforeAfterSchema,
  pricing_cards: pricingCardsSchema,
  testimonials: testimonialsSchema,
  faq: faqSchema,
  cta_banner: ctaBannerSchema,
} as const;

export type BlockType = keyof typeof blockSchemas;

export const blockTypeSchema = z.enum(
  Object.keys(blockSchemas) as [BlockType, ...BlockType[]],
);

export function parseSectionData(type: string, data: unknown): unknown | null {
  const parsedType = blockTypeSchema.safeParse(type);
  if (!parsedType.success) return null;
  const parsed = blockSchemas[parsedType.data].safeParse(data);
  return parsed.success ? parsed.data : null;
}
