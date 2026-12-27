import { z } from 'zod';

export const serviceCategorySchema = z.enum(['quick_wash', 'detailing']);

export const createServiceSchema = z.object({
  name: z.string().min(1).max(80),
  slug: z.string().min(1).max(80).optional(),
  description: z.string().max(300).optional(),
  category: serviceCategorySchema,
  durationMinutes: z.number().int().min(5).max(600),
  basePrice: z.number().positive(),
});

export const updateServiceSchema = z.object({
  name: z.string().min(1).max(80).optional(),
  description: z.string().max(300).optional(),
  category: serviceCategorySchema.optional(),
  durationMinutes: z.number().int().min(5).max(600).optional(),
  basePrice: z.number().positive().optional(),
  active: z.boolean().optional(),
});

export const createWorkBaySchema = z.object({
  name: z.string().min(1).max(60),
  category: serviceCategorySchema,
  sortOrder: z.number().int().min(0).optional(),
});

export const setBayActiveSchema = z.object({
  bayId: z.uuid(),
  isActive: z.boolean(),
});

export const bayBlockSchema = z
  .object({
    workBayId: z.uuid(),
    startsAt: z.date(),
    endsAt: z.date(),
    reason: z.string().max(200).optional(),
  })
  .refine((input) => input.endsAt > input.startsAt, 'endsAt debe ser posterior a startsAt');
