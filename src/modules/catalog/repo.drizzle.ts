import { asc, eq } from 'drizzle-orm';
import { db } from '../../core/db';
import type { Database } from '../../core/db';
import type { AuditEntry } from '../../core/audit';
import { auditLog } from '../../db/schema/audit-log';
import { services } from '../../db/schema/services';
import { workBays } from '../../db/schema/work-bays';
import type { ServiceCategory } from './types';
import type { CatalogRepo } from './types';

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
      return {
        id: row!.id,
        name: row!.name,
        description: row!.description,
        category: row!.category,
        durationMinutes: row!.durationMinutes,
        basePrice: row!.basePrice,
        active: row!.active,
      };
    },

    async updateService(id, patch) {
      const [row] = await drizzle.update(services).set(patch).where(eq(services.id, id)).returning();
      return {
        id: row!.id,
        name: row!.name,
        description: row!.description,
        category: row!.category,
        durationMinutes: row!.durationMinutes,
        basePrice: row!.basePrice,
        active: row!.active,
      };
    },

    async listServices(category?: ServiceCategory) {
      const rows = category
        ? await drizzle.select().from(services).where(eq(services.category, category)).orderBy(asc(services.name))
        : await drizzle.select().from(services).orderBy(asc(services.name));
      return rows.map((row) => ({
        id: row.id,
        name: row.name,
        description: row.description,
        category: row.category,
        durationMinutes: row.durationMinutes,
        basePrice: row.basePrice,
        active: row.active,
      }));
    },

    async createWorkBay(input) {
      const [row] = await drizzle.insert(workBays).values(input).returning();
      return { id: row!.id, name: row!.name, category: row!.category, blocked: row!.blocked };
    },

    async listWorkBays() {
      const rows = await drizzle.select().from(workBays).orderBy(asc(workBays.name));
      return rows.map((row) => ({ id: row.id, name: row.name, category: row.category, blocked: row.blocked }));
    },

    async setBayBlocked(id, blocked) {
      const [row] = await drizzle
        .update(workBays)
        .set({ blocked })
        .where(eq(workBays.id, id))
        .returning();
      return { id: row!.id, name: row!.name, category: row!.category, blocked: row!.blocked };
    },

    audit,
  };
}
