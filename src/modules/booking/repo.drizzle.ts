import { and, asc, eq, gte, lte, ne } from 'drizzle-orm';
import { db } from '../../core/db';
import type { Database } from '../../core/db';
import type { AuditEntry } from '../../core/audit';
import { auditLog } from '../../db/schema/audit-log';
import { appointments } from '../../db/schema/appointments';

import { services } from '../../db/schema/services';
import { workBays } from '../../db/schema/work-bays';
import { calculateFreeSlots, dayBounds } from './rules';
import type { BookingRepo } from './repo';
import type { AppointmentRow, AppointmentStatus, FreeSlot, ServiceRef, WorkBayRef } from './types';

function toAppointmentRow(row: typeof appointments.$inferSelect): AppointmentRow {
  return {
    id: row.id,
    clientId: row.clientId,
    vehicleId: row.vehicleId,
    serviceId: row.serviceId,
    workBayId: row.workBayId,
    status: row.status,
    startsAt: row.startsAt,
    endsAt: row.endsAt,
    notes: row.notes,
  };
}

export function createDrizzleBookingRepo(drizzle: Database = db): BookingRepo {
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
    async getService(serviceId): Promise<ServiceRef | null> {
      const [row] = await drizzle.select().from(services).where(eq(services.id, serviceId));
      return row
        ? { id: row.id, name: row.name, category: row.category, durationMinutes: row.durationMinutes, active: row.active }
        : null;
    },

    async listWorkBays(): Promise<WorkBayRef[]> {
      const rows = await drizzle.select().from(workBays).orderBy(asc(workBays.name));
      return rows.map((row) => ({ id: row.id, name: row.name, category: row.category, blocked: row.blocked }));
    },

    async listActiveAppointments(workBayId, from, to): Promise<AppointmentRow[]> {
      const rows = await drizzle
        .select()
        .from(appointments)
        .where(
          and(
            eq(appointments.workBayId, workBayId),
            gte(appointments.startsAt, from),
            lte(appointments.startsAt, to),
            ne(appointments.status, 'cancelado'),
          ),
        );
      return rows.map(toAppointmentRow);
    },

    async createAppointment(input) {
      const [row] = await drizzle
        .insert(appointments)
        .values({ ...input, notes: input.notes ?? null })
        .returning();
      return toAppointmentRow(row!);
    },

    async getAppointment(id): Promise<AppointmentRow | null> {
      const [row] = await drizzle.select().from(appointments).where(eq(appointments.id, id));
      return row ? toAppointmentRow(row) : null;
    },

    async updateStatus(id, status: AppointmentStatus): Promise<AppointmentRow> {
      const [row] = await drizzle
        .update(appointments)
        .set({ status })
        .where(eq(appointments.id, id))
        .returning();
      return toAppointmentRow(row!);
    },

    async listFreeSlots(serviceId, day): Promise<FreeSlot[]> {
      const [service] = await drizzle.select().from(services).where(eq(services.id, serviceId));
      if (!service) return [];
      const { from, to } = dayBounds(day);
      const bayRows = await drizzle.select().from(workBays);
      const appointmentRows = await drizzle
        .select()
        .from(appointments)
        .where(and(gte(appointments.startsAt, from), lte(appointments.startsAt, to), ne(appointments.status, 'cancelado')));
      return calculateFreeSlots({
        service: { id: service.id, name: service.name, category: service.category, durationMinutes: service.durationMinutes, active: service.active },
        workBays: bayRows.map((row) => ({ id: row.id, name: row.name, category: row.category, blocked: row.blocked })),
        appointments: appointmentRows.map(toAppointmentRow),
        day,
      });
    },

    audit,
  };
}
