import { z } from 'zod';

export const sceneCategorySchema = z.enum([
  'quick_wash',
  'detailing',
  'reception',
  'inspection',
  'bodywork',
  'paint',
  'checkout',
]);
export type SceneCategory = z.output<typeof sceneCategorySchema>;

export const rectSchema = z.object({
  x: z.number().min(0).max(100),
  y: z.number().min(0).max(100),
  width: z.number().min(1).max(100),
  height: z.number().min(1).max(100),
  radius: z.number().min(0).max(40).default(3),
});

export const hexColorSchema = z.string().regex(/^#[0-9a-fA-F]{6}$/, 'Debe ser un color hex #RRGGBB');

export const sceneHotspotSchema = z.object({
  id: z.uuid(),
  slug: z.string().min(1),
  title: z.string().min(1),
  subtitle: z.string().nullable(),
  category: sceneCategorySchema,
  durationMin: z.number().int().positive().nullable(),
  priceFrom: z.number().nonnegative().nullable(),
  currency: z.string().default('ARS'),
  rect: rectSchema,
  lightColor: hexColorSchema.default('#EE1C25'),
  photoLayer: z.string().max(40).nullable(),
  zoomScale: z.number().min(1).max(1.8).default(1.12),
  isVisible: z.boolean().default(true),
  sortOrder: z.number().int().default(0),
  serviceId: z.uuid().nullable(),
  workBayId: z.uuid().nullable(),
  serviceName: z.string().nullable(),
  bayName: z.string().nullable(),
  isActive: z.boolean().default(true),
  camera3dPos: z
    .object({ x: z.number(), y: z.number(), z: z.number() })
    .nullable()
    .optional(),
});

export type SceneHotspot = z.output<typeof sceneHotspotSchema>;

export const updateHotspotSchema = z.object({
  id: z.uuid(),
  title: z.string().min(1).max(80).optional(),
  subtitle: z.string().max(200).optional(),
  category: sceneCategorySchema.optional(),
  lightColor: hexColorSchema.optional(),
  rect: rectSchema.optional(),
  zoomScale: z.number().min(1).max(1.8).optional(),
  isVisible: z.boolean().optional(),
  sortOrder: z.number().int().optional(),
});

export const hotspotDataSchema = sceneHotspotSchema.omit({
  id: true,
  serviceName: true,
  bayName: true,
  isActive: true,
});

export function clampZoom(zoom: number): number {
  if (!Number.isFinite(zoom)) return 1;
  return Math.min(1.8, Math.max(1, zoom));
}

export type HotspotData = z.output<typeof hotspotDataSchema>;
