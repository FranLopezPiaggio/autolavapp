import { z } from 'zod';

export function normalizePlate(raw: string): string {
  return raw.trim().toUpperCase().replace(/[\s-]+/g, '');
}

export type PlateFormat = 'mercosur' | 'legacy' | 'custom';

const MERCOSUR = /^[A-Z]{2}\d{3}[A-Z]{2}$/;
const LEGACY = /^[A-Z]{3}\d{3}$/;

export function detectPlateFormat(plate: string): PlateFormat {
  const normalized = normalizePlate(plate);
  if (MERCOSUR.test(normalized)) return 'mercosur';
  if (LEGACY.test(normalized)) return 'legacy';
  return 'custom';
}

export const plateSchema = z.string().min(6).max(10).transform(normalizePlate);

export const bodyTypeSchema = z.enum(['sedan', 'hatchback', 'suv', 'pickup', 'coupe', 'van', 'moto']);
export type BodyType = z.output<typeof bodyTypeSchema>;

export const colorHexSchema = z.string().regex(/^#[0-9a-fA-F]{6}$/, 'Debe ser un color hex #RRGGBB');
