import { asc, eq } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '../../core/db';
import type { Database } from '../../core/db';
import { ValidationError } from '../../core/errors';
import type { AuditEntry } from '../../core/audit';
import { auditLog } from '../../db/schema/audit-log';
import { sceneHotspots } from '../../db/schema/scene-hotspots';
import { services } from '../../db/schema/services';
import { workBays } from '../../db/schema/work-bays';
import { clampZoom, sceneHotspotSchema, updateHotspotSchema, type SceneHotspot } from './schema';
import type { SceneRepo, SceneRepoHotspot } from './types';

function mapRow(row: {
  hotspot: typeof sceneHotspots.$inferSelect;
  service: typeof services.$inferSelect | null;
  bay: typeof workBays.$inferSelect | null;
}): SceneRepoHotspot {
  const camera = row.hotspot.camera3dJson as { x: number; y: number; z: number } | null | undefined;
  return {
    id: row.hotspot.id,
    slug: row.hotspot.slug ?? row.hotspot.label ?? row.hotspot.id,
    title: row.hotspot.title ?? row.hotspot.label ?? 'Bahía',
    subtitle: row.hotspot.subtitle,
    category: row.hotspot.category ?? row.service?.category ?? 'quick_wash',
    durationMin: row.hotspot.durationMin ?? row.service?.durationMinutes ?? null,
    priceFrom: row.hotspot.priceFrom != null ? Number(row.hotspot.priceFrom) : row.service?.basePrice != null ? Number(row.service.basePrice) : null,
    currency: row.hotspot.currency,
    rectX: row.hotspot.rectX,
    rectY: row.hotspot.rectY,
    rectWidth: row.hotspot.rectWidth,
    rectHeight: row.hotspot.rectHeight,
    rectRadius: row.hotspot.rectRadius,
    lightColor: row.hotspot.lightColor,
    photoLayer: row.hotspot.photoLayer,
    zoomScale: clampZoom(Number(row.hotspot.zoomScale)),
    isVisible: row.hotspot.isVisible,
    sortOrder: row.hotspot.sortOrder,
    serviceId: row.hotspot.serviceId,
    workBayId: row.hotspot.workBayId,
    camera3dPos: camera ?? null,
    serviceName: row.service?.name ?? null,
    serviceActive: row.service?.active ?? true,
    bayName: row.bay?.name ?? null,
    bayActive: row.bay?.isActive ?? true,
    bayBlocked: row.bay?.blocked ?? false,
  };
}

function toSceneHotspot(row: SceneRepoHotspot): SceneHotspot {
  const parsed = sceneHotspotSchema.safeParse({
    ...row,
    rect: {
      x: row.rectX,
      y: row.rectY,
      width: row.rectWidth,
      height: row.rectHeight,
      radius: row.rectRadius,
    },
    isActive: row.serviceActive && row.bayActive && !row.bayBlocked,
  });
  if (!parsed.success) throw new ValidationError(z.prettifyError(parsed.error));
  return parsed.data;
}

export function createDrizzleSceneRepo(drizzle: Database = db): SceneRepo {
  const baseQuery = () =>
    drizzle
      .select({ hotspot: sceneHotspots, service: services, bay: workBays })
      .from(sceneHotspots)
      .leftJoin(services, eq(sceneHotspots.serviceId, services.id))
      .leftJoin(workBays, eq(sceneHotspots.workBayId, workBays.id))
      .orderBy(asc(sceneHotspots.sortOrder), asc(sceneHotspots.id));

  async function audit(entry: AuditEntry): Promise<void> {
    await drizzle.insert(auditLog).values({
      actor: entry.actor,
      actorType: entry.actorType ?? 'admin',
      actorId: entry.actorId ?? null,
      scope: entry.scope,
      action: entry.action,
      entityType: entry.entityType,
      entityId: entry.entityId,
      payload: entry.payload ?? null,
      beforeJson: entry.before ?? null,
      afterJson: entry.after ?? null,
    });
  }

  return {
    async listHotspots() {
      return (await baseQuery()).map(mapRow);
    },

    async getHotspot(id) {
      const rows = await drizzle
        .select({ hotspot: sceneHotspots, service: services, bay: workBays })
        .from(sceneHotspots)
        .leftJoin(services, eq(sceneHotspots.serviceId, services.id))
        .leftJoin(workBays, eq(sceneHotspots.workBayId, workBays.id))
        .where(eq(sceneHotspots.id, id));
      return rows[0] ? mapRow(rows[0]) : null;
    },

    async updateHotspot(id, patch) {
      const [updated] = await drizzle
        .update(sceneHotspots)
        .set(patch)
        .where(eq(sceneHotspots.id, id))
        .returning();
      const row = await this.getHotspot(id);
      if (!updated || !row) throw new ValidationError(`Hotspot ${id} no encontrado`);
      return row;
    },

    audit,
  };
}

export async function getPublicSceneData(repo: SceneRepo = createDrizzleSceneRepo()): Promise<SceneHotspot[]> {
  const rows = await repo.listHotspots();
  return rows.filter((row) => row.isVisible).map(toSceneHotspot);
}
