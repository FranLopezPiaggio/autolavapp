import { z } from 'zod';

export const serviceCategorySchema = z.enum(['quick_wash', 'detailing']);

export const createServiceSchema = z.object({
  name: z.string().min(1).max(80),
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
});
