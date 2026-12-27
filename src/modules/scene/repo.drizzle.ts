import { asc, eq } from 'drizzle-orm';
import { db } from '../../core/db';
import type { Database } from '../../core/db';
import { sceneHotspots } from '../../db/schema/scene-hotspots';
import { services } from '../../db/schema/services';
import { workBays } from '../../db/schema/work-bays';
import type { SceneRepo } from './types';
import type { SceneHotspotRow } from './types';

function mapRow(row: {
  hotspot: typeof sceneHotspots.$inferSelect;
  service: typeof services.$inferSelect | null;
  bay: typeof workBays.$inferSelect | null;
}): SceneHotspotRow {
  return {
    id: row.hotspot.id,
    label: row.hotspot.label,
    xPct: row.hotspot.xPct,
    yPct: row.hotspot.yPct,
    zoomScale: Number(row.hotspot.zoomScale),
    serviceId: row.hotspot.serviceId ?? undefined,
    workBayId: row.hotspot.workBayId ?? undefined,
    camera3dJson: (row.hotspot.camera3dJson as Record<string, unknown> | null) ?? undefined,
    serviceName: row.service?.name ?? null,
    servicePrice: row.service?.basePrice ?? null,
    serviceDurationMin: row.service?.durationMinutes ?? null,
    bayName: row.bay?.name ?? null,
    bayCategory: row.bay?.category ?? null,
  };
}

export function createDrizzleSceneRepo(drizzle: Database = db): SceneRepo {
  const query = () =>
    drizzle
      .select({ hotspot: sceneHotspots, service: services, bay: workBays })
      .from(sceneHotspots)
      .leftJoin(services, eq(sceneHotspots.serviceId, services.id))
      .leftJoin(workBays, eq(sceneHotspots.workBayId, workBays.id))
      .orderBy(asc(sceneHotspots.xPct));

  return {
    async listHotspots() {
      return (await query()).map(mapRow);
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
  };
}
