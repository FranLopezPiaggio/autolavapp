import { z } from 'zod';

export const upsertClientSchema = z.object({
  fullName: z.string().min(1).max(120),
  phone: z.string().min(6).max(30),
});

export const upsertVehicleSchema = z.object({
  clientId: z.uuid().optional(),
  plate: z.string().min(6).max(10),
  brand: z.string().max(40).optional(),
  model: z.string().max(40).optional(),
});

export const vehicleHistorySchema = z.object({
  plate: z.string().min(6).max(10),
});
