import { and, asc, eq, gte, lte } from 'drizzle-orm';
import { db } from '../../core/db';
import type { Database } from '../../core/db';
import type { AuditEntry } from '../../core/audit';
import { auditLog } from '../../db/schema/audit-log';
import { services } from '../../db/schema/services';
import { workBays } from '../../db/schema/work-bays';
import { bayBlocks } from '../../db/schema/bay-blocks';
import type { ServiceCategory, CatalogRepo, ServiceRow, WorkBayRow, BayBlockRow } from './types';

function toServiceRow(row: typeof services.$inferSelect): ServiceRow {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    description: row.description,
    category: row.category,
    durationMinutes: row.durationMinutes,
    basePrice: row.basePrice,
    active: row.active,
  };
}

function toBayRow(row: typeof workBays.$inferSelect): WorkBayRow {
  return {
    id: row.id,
    name: row.name,
    category: row.category,
    isActive: row.isActive,
    sortOrder: row.sortOrder,
    blocked: row.blocked,
  };
}

function toBlockRow(row: typeof bayBlocks.$inferSelect): BayBlockRow {
  return {
    id: row.id,
    workBayId: row.workBayId,
    startsAt: row.startsAt,
    endsAt: row.endsAt,
    reason: row.reason,
  };
}

export function createDrizzleCatalogRepo(drizzle: Database = db): CatalogRepo {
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
    async createService(input) {
      const [row] = await drizzle.insert(services).values(input).returning();
      return toServiceRow(row!);
    },

    async updateService(id, patch) {
      const [row] = await drizzle.update(services).set(patch).where(eq(services.id, id)).returning();
      return toServiceRow(row!);
    },

    async listServices(category?: ServiceCategory) {
      const rows = category
        ? await drizzle.select().from(services).where(eq(services.category, category)).orderBy(asc(services.name))
        : await drizzle.select().from(services).orderBy(asc(services.name));
      return rows.map(toServiceRow);
    },

    async createWorkBay(input) {
      const [row] = await drizzle.insert(workBays).values(input).returning();
      return toBayRow(row!);
    },

    async listWorkBays() {
      const rows = await drizzle.select().from(workBays).orderBy(asc(workBays.sortOrder), asc(workBays.name));
      return rows.map(toBayRow);
    },

    async setBayBlocked(id, blocked) {
      const [row] = await drizzle.update(workBays).set({ blocked }).where(eq(workBays.id, id)).returning();
      return toBayRow(row!);
    },

    async setBayActive(id, isActive) {
      const [row] = await drizzle.update(workBays).set({ isActive }).where(eq(workBays.id, id)).returning();
      return toBayRow(row!);
    },

    async listBayBlocks(workBayId, from, to) {
      const rows = await drizzle
        .select()
        .from(bayBlocks)
        .where(and(eq(bayBlocks.workBayId, workBayId), gte(bayBlocks.endsAt, from), lte(bayBlocks.startsAt, to)));
      return rows.map(toBlockRow);
    },

    async createBayBlock(input) {
      const [row] = await drizzle
        .insert(bayBlocks)
        .values({ ...input, reason: input.reason ?? null })
        .returning();
      return toBlockRow(row!);
    },

    async deleteBayBlock(id) {
      await drizzle.delete(bayBlocks).where(eq(bayBlocks.id, id));
    },

    audit,
  };
}
