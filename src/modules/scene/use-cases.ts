import { z } from 'zod';
import { NotFoundError, ValidationError } from '../../core/errors';
import { clampZoom, hotspotRowSchema } from './schemas';
import type { SceneRepo } from './types';
import type { SceneHotspotRow } from './types';

function fail(error: z.ZodError): never {
  throw new ValidationError(z.prettifyError(error));
}

export async function listSceneHotspots(repo: SceneRepo): Promise<SceneHotspotRow[]> {
  const rows = await repo.listHotspots();
  return rows.map((row) => {
    const parsed = hotspotRowSchema.safeParse(row);
    if (!parsed.success) fail(parsed.error);
    return { ...parsed.data, zoomScale: clampZoom(parsed.data.zoomScale) };
  });
}

export async function getSceneHotspot(repo: SceneRepo, id: string): Promise<SceneHotspotRow> {
  const row = await repo.getHotspot(id);
  if (!row) throw new NotFoundError(`Hotspot ${id} no encontrado`);
  const parsed = hotspotRowSchema.safeParse(row);
  if (!parsed.success) fail(parsed.error);
  return { ...parsed.data, zoomScale: clampZoom(parsed.data.zoomScale) };
}
