import { desc, eq } from 'drizzle-orm';
import { db } from '../../core/db';
import type { Database } from '../../core/db';
import type { AuditEntry } from '../../core/audit';
import { auditLog } from '../../db/schema/audit-log';
import { clients } from '../../db/schema/clients';
import { vehicles } from '../../db/schema/vehicles';
import { appointments } from '../../db/schema/appointments';
import { services } from '../../db/schema/services';
import type { CrmRepo } from './types';
import type { AppointmentWithService, ClientRow, VehicleRow } from './types';

export function createDrizzleCrmRepo(drizzle: Database = db): CrmRepo {
  async function audit(entry: AuditEntry): Promise<void> {
    await drizzle.insert(auditLog).values({
      actor: entry.actor,
      scope: entry.scope,
      action: entry.action,
      entityType: entry.entityType,
      entityId: entry.entityId,
      payload: entry.payload ?? null,
    });
  }

  return {
    async findClientByPhone(phone): Promise<ClientRow | null> {
      const [row] = await drizzle.select().from(clients).where(eq(clients.phone, phone));
      return row ? { id: row.id, fullName: row.fullName, phone: row.phone } : null;
    },

    async createClient(input): Promise<ClientRow> {
      const [row] = await drizzle.insert(clients).values(input).returning();
      return { id: row!.id, fullName: row!.fullName, phone: row!.phone };
    },

    async findVehicleByPlate(plate): Promise<VehicleRow | null> {
      const [row] = await drizzle.select().from(vehicles).where(eq(vehicles.plate, plate));
      return row ? { id: row.id, clientId: row.clientId, plate: row.plate, brand: row.brand, model: row.model } : null;
    },

    async createVehicle(input): Promise<VehicleRow> {
      const [row] = await drizzle.insert(vehicles).values(input).returning();
      return { id: row!.id, clientId: row!.clientId, plate: row!.plate, brand: row!.brand, model: row!.model };
    },

    async updateVehicle(id, patch): Promise<VehicleRow> {
      const [row] = await drizzle.update(vehicles).set(patch).where(eq(vehicles.id, id)).returning();
      return { id: row!.id, clientId: row!.clientId, plate: row!.plate, brand: row!.brand, model: row!.model };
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
