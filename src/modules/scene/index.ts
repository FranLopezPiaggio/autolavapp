import { z } from 'zod';
import { ValidationError, NotFoundError } from '../../core/errors';
import type { AuditEntry } from '../../core/audit';
import { clampZoom, updateHotspotSchema, type SceneHotspot } from './schema';
import type { SceneRepo } from './types';
import { getPublicSceneData } from './queries';

export { getPublicSceneData } from './queries';
export { createDrizzleSceneRepo } from './queries';
export { SEED_HOTSPOTS } from './seed-data';
export * from './schema';
export type { SceneRepo, SceneRepoHotspot, SceneHotspotRow } from './types';

type AuditMeta = Partial<Omit<AuditEntry, 'action' | 'entityType' | 'entityId'>>;

export async function listSceneHotspots(repo: SceneRepo): Promise<SceneHotspot[]> {
  return getPublicSceneData(repo);
}

export async function getSceneHotspot(repo: SceneRepo, id: string): Promise<SceneHotspot> {
  const row = await repo.getHotspot(id);
  if (!row) throw new NotFoundError(`Hotspot ${id} no encontrado`);
  const rows = await getPublicSceneData({
    ...repo,
    listHotspots: () => Promise.resolve([row]),
  });
  return rows[0]!;
}

export async function updateSceneHotspot(
  repo: SceneRepo,
  input: unknown,
  auditMeta?: AuditMeta,
): Promise<SceneHotspot> {
  const parsed = updateHotspotSchema.safeParse(input);
  if (!parsed.success) throw new ValidationError(z.prettifyError(parsed.error));
  const { id, rect, zoomScale, ...rest } = parsed.data;

  const patch: Parameters<SceneRepo['updateHotspot']>[1] = {
    ...rest,
    ...(rect !== undefined
      ? {
          rectX: rect.x,
          rectY: rect.y,
          rectWidth: rect.width,
          rectHeight: rect.height,
          rectRadius: rect.radius,
        }
      : {}),
    ...(zoomScale !== undefined ? { zoomScale: clampZoom(zoomScale).toFixed(2) } : {}),
  };
  const updated = await repo.updateHotspot(id, patch);
  await repo.audit({
    actor: auditMeta?.actor ?? 'mcp',
    actorType: auditMeta?.actorType ?? 'mcp_agent',
    actorId: auditMeta?.actorId,
    scope: auditMeta?.scope ?? 'cms_editor',
    action: 'scene.hotspot.update',
    entityType: 'scene_hotspot',
    entityId: id,
    payload: patch,
  });
  return (await getSceneHotspot(repo, id));
}
