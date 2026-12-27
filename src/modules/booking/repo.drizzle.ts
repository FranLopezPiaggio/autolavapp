import { and, asc, eq, gt, gte, lt, lte, ne } from 'drizzle-orm';
import { db } from '../../core/db';
import type { Database } from '../../core/db';
import { ConflictError } from '../../core/errors';
import type { AuditEntry } from '../../core/audit';
import { auditLog } from '../../db/schema/audit-log';
import { appointments } from '../../db/schema/appointments';
import { bayBlocks } from '../../db/schema/bay-blocks';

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
      return rows.map((row) => ({ id: row.id, name: row.name, category: row.category, isActive: row.isActive, blocked: row.blocked }));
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

    async listBayBlocks(workBayId, from, to) {
      const rows = await drizzle
        .select()
        .from(bayBlocks)
        .where(and(eq(bayBlocks.workBayId, workBayId), gte(bayBlocks.endsAt, from), lte(bayBlocks.startsAt, to)));
      return rows.map((row) => ({ startsAt: row.startsAt, endsAt: row.endsAt }));
    },

    async createAppointment(input) {
      return drizzle.transaction(async (tx) => {
        const [bay] = await tx
          .select()
          .from(workBays)
          .where(eq(workBays.id, input.workBayId))
          .for('update');
        if (!bay || bay.blocked || !bay.isActive) {
          throw new ConflictError('La bahía no está disponible');
        }

        const overlapping = await tx
          .select({ id: appointments.id })
          .from(appointments)
          .where(
            and(
              eq(appointments.workBayId, input.workBayId),
              ne(appointments.status, 'cancelado'),
              lt(appointments.startsAt, input.endsAt),
              gt(appointments.endsAt, input.startsAt),
            ),
          )
          .limit(1);
        if (overlapping.length > 0) {
          throw new ConflictError('La bahía ya tiene un turno en ese horario');
        }

        const blocking = await tx
          .select({ id: bayBlocks.id })
          .from(bayBlocks)
          .where(
            and(
              eq(bayBlocks.workBayId, input.workBayId),
              lt(bayBlocks.startsAt, input.endsAt),
              gt(bayBlocks.endsAt, input.startsAt),
            ),
          )
          .limit(1);
        if (blocking.length > 0) {
          throw new ConflictError('La bahía tiene una franja bloqueada en ese horario');
        }

        const [row] = await tx
          .insert(appointments)
          .values({ ...input, notes: input.notes ?? null })
          .returning();
        return toAppointmentRow(row!);
      });
    },

    async createSequentialAppointments(input) {
      return drizzle.transaction(async (tx) => {
        const [bay] = await tx
          .select()
          .from(workBays)
          .where(eq(workBays.id, input.workBayId))
          .for('update');
        if (!bay || bay.blocked || !bay.isActive) {
          throw new ConflictError('La bahía no está disponible');
        }

        const first = input.items[0];
        const last = input.items[input.items.length - 1];
        if (!first || !last) throw new ConflictError('La nota no tiene servicios');

        const overlapping = await tx
          .select({ id: appointments.id })
          .from(appointments)
          .where(
            and(
              eq(appointments.workBayId, input.workBayId),
              ne(appointments.status, 'cancelado'),
              lt(appointments.startsAt, last.endsAt),
              gt(appointments.endsAt, first.startsAt),
            ),
          )
          .limit(1);
        if (overlapping.length > 0) {
          throw new ConflictError('La bahía ya tiene un turno en ese horario');
        }

        const blocking = await tx
          .select({ id: bayBlocks.id })
          .from(bayBlocks)
          .where(
            and(
              eq(bayBlocks.workBayId, input.workBayId),
              lt(bayBlocks.startsAt, last.endsAt),
              gt(bayBlocks.endsAt, first.startsAt),
            ),
          )
          .limit(1);
        if (blocking.length > 0) {
          throw new ConflictError('La bahía tiene una franja bloqueada en ese horario');
        }

        const rows = await tx
          .insert(appointments)
          .values(
            input.items.map((item) => ({
              clientId: input.clientId,
              vehicleId: input.vehicleId,
              serviceId: item.serviceId,
              workBayId: input.workBayId,
              startsAt: item.startsAt,
              endsAt: item.endsAt,
              notes: null,
            })),
          )
          .returning();
        return rows.map(toAppointmentRow);
      });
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
      const blockRows = await drizzle
        .select()
        .from(bayBlocks)
        .where(and(gte(bayBlocks.endsAt, from), lte(bayBlocks.startsAt, to)));
      return calculateFreeSlots({
        service: { id: service.id, name: service.name, category: service.category, durationMinutes: service.durationMinutes, active: service.active },
        workBays: bayRows.map((row) => ({ id: row.id, name: row.name, category: row.category, isActive: row.isActive, blocked: row.blocked })),
        appointments: appointmentRows.map(toAppointmentRow),
        bayBlocks: blockRows.map((row) => ({ workBayId: row.workBayId, startsAt: row.startsAt, endsAt: row.endsAt })),
        day,
      });
    },

    audit,
  };
}
