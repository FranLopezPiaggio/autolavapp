import { asc, desc, eq, ilike, or } from 'drizzle-orm';
import { db } from '../../core/db';
import type { Database } from '../../core/db';
import type { AuditEntry } from '../../core/audit';
import { auditLog } from '../../db/schema/audit-log';
import { clients } from '../../db/schema/clients';
import { vehicles } from '../../db/schema/vehicles';
import { appointments } from '../../db/schema/appointments';
import { services } from '../../db/schema/services';
import type { BodyType } from './plate';
import type { CrmRepo } from './types';
import type { AppointmentWithService, ClientRow, VehicleRow } from './types';

function toClientRow(row: typeof clients.$inferSelect): ClientRow {
  return { id: row.id, fullName: row.fullName, phone: row.phone, email: row.email };
}

function toVehicleRow(row: typeof vehicles.$inferSelect): VehicleRow {
  return {
    id: row.id,
    clientId: row.clientId,
    plate: row.plate,
    brand: row.brand,
    model: row.model,
    year: row.year,
    colorHex: row.colorHex,
    bodyType: row.bodyType as BodyType | null,
    model3dKey: row.model3dKey,
  };
}

export function createDrizzleCrmRepo(drizzle: Database = db): CrmRepo {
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
    async findClientByPhone(phone) {
      const [row] = await drizzle.select().from(clients).where(eq(clients.phone, phone));
      return row ? toClientRow(row) : null;
    },

    async createClient(input) {
      const [row] = await drizzle.insert(clients).values(input).returning();
      return toClientRow(row!);
    },

    async getClient(clientId) {
      const [row] = await drizzle.select().from(clients).where(eq(clients.id, clientId));
      return row ? toClientRow(row) : null;
    },

    async findVehicleByPlate(plate) {
      const [row] = await drizzle.select().from(vehicles).where(eq(vehicles.plate, plate));
      return row ? toVehicleRow(row) : null;
    },

    async getVehicle(vehicleId) {
      const [row] = await drizzle.select().from(vehicles).where(eq(vehicles.id, vehicleId));
      return row ? toVehicleRow(row) : null;
    },

    async createVehicle(input) {
      const [row] = await drizzle.insert(vehicles).values(input).returning();
      return toVehicleRow(row!);
    },

    async updateVehicle(id, patch) {
      const [row] = await drizzle.update(vehicles).set(patch).where(eq(vehicles.id, id)).returning();
      return toVehicleRow(row!);
    },

    async listVehiclesByClient(clientId) {
      const rows = await drizzle.select().from(vehicles).where(eq(vehicles.clientId, clientId)).orderBy(asc(vehicles.plate));
      return rows.map(toVehicleRow);
    },

    async searchClients(query) {
      const term = `%${query.trim()}%`;
      const byNameOrPhone = await drizzle
        .select()
        .from(clients)
        .where(or(ilike(clients.fullName, term), ilike(clients.phone, term)));
      const byPlate = await drizzle
        .select({ client: clients })
        .from(vehicles)
        .innerJoin(clients, eq(vehicles.clientId, clients.id))
        .where(ilike(vehicles.plate, term));
      const seen = new Map<string, ClientRow>();
      for (const row of [...byNameOrPhone, ...byPlate.map((r) => r.client)]) {
        seen.set(row.id, toClientRow(row));
      }
      return Array.from(seen.values());
    },

    async listAppointmentsByVehicle(vehicleId): Promise<AppointmentWithService[]> {
      const rows = await drizzle
        .select({ appointment: appointments, serviceName: services.name })
        .from(appointments)
        .innerJoin(services, eq(appointments.serviceId, services.id))
        .where(eq(appointments.vehicleId, vehicleId))
        .orderBy(desc(appointments.startsAt));
      return rows.map(({ appointment, serviceName }) => ({
        id: appointment.id,
        clientId: appointment.clientId,
        vehicleId: appointment.vehicleId,
        serviceId: appointment.serviceId,
        workBayId: appointment.workBayId,
        status: appointment.status,
        startsAt: appointment.startsAt,
        endsAt: appointment.endsAt,
        notes: appointment.notes,
        serviceName,
      }));
    },

    audit,
  };
}
