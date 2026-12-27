import { z } from 'zod';
import { bodyTypeSchema, colorHexSchema, plateSchema } from './plate';

export const upsertClientSchema = z.object({
  fullName: z.string().min(1).max(120),
  phone: z.string().min(6).max(30),
  email: z.email().optional(),
});

export const upsertVehicleSchema = z.object({
  clientId: z.uuid().optional(),
  plate: plateSchema,
  brand: z.string().max(40).optional(),
  model: z.string().max(40).optional(),
  year: z.number().int().min(1950).max(2100).optional(),
  colorHex: colorHexSchema.optional(),
  bodyType: bodyTypeSchema.optional(),
  model3dKey: z.string().max(80).optional(),
});

export const registerClientWithVehicleSchema = upsertClientSchema.and(upsertVehicleSchema);

export const vehicleHistorySchema = z.object({
  plate: plateSchema,
});
