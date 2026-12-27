import { z } from 'zod';

export const hotspotDataSchema = z.object({
  label: z.string().min(1).max(80),
  xPct: z.number().int().min(0).max(100),
  yPct: z.number().int().min(0).max(100),
  zoomScale: z.number().min(1).max(3),
  serviceId: z.uuid().optional(),
  workBayId: z.uuid().optional(),
  camera3dJson: z.record(z.string(), z.unknown()).optional(),
});

export type HotspotData = z.output<typeof hotspotDataSchema>;

export const hotspotRowSchema = hotspotDataSchema.extend({
  id: z.uuid(),
  serviceName: z.string().nullable(),
  servicePrice: z.string().nullable(),
  serviceDurationMin: z.number().int().nullable(),
  bayName: z.string().nullable(),
  bayCategory: z.enum(['quick_wash', 'detailing']).nullable(),
});

export function clampZoom(zoom: number): number {
  if (!Number.isFinite(zoom)) return 1;
  return Math.min(3, Math.max(1, zoom));
}
