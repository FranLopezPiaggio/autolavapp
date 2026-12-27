import { z } from 'zod';
import { ValidationError, NotFoundError, ConflictError } from '../../core/errors';
import type { AuditEntry } from '../../core/audit';
import { blocksOverlap, canTransition, calculateFreeSlots, dayBounds, isWithinBusinessHours } from './rules';
import { createAppointmentSchema, createNoteBookingSchema, transitionSchema } from './schemas';
import type { BookingRepo } from './repo';
import type { AppointmentRow, AppointmentStatus, FreeSlot } from './types';

type AuditMeta = Partial<Omit<AuditEntry, 'action' | 'entityType' | 'entityId'>>;

function auditEntry(meta: AuditMeta | undefined, action: string, entityType: string, entityId: string | null, payload?: unknown): AuditEntry {
  return {
    actor: meta?.actor ?? 'booking',
    scope: meta?.scope ?? 'ops_admin',
    action,
    entityType,
    entityId,
    payload,
  };
}

function fail(error: z.ZodError): never {
  throw new ValidationError(z.prettifyError(error));
}

export async function listFreeSlots(
  repo: BookingRepo,
  serviceId: string,
  day: Date,
): Promise<FreeSlot[]> {
  return repo.listFreeSlots(serviceId, day);
}

export async function createAppointment(
  repo: BookingRepo,
  input: unknown,
  auditMeta?: AuditMeta,
): Promise<AppointmentRow> {
  const parsed = createAppointmentSchema.safeParse(input);
  if (!parsed.success) fail(parsed.error);
  const { clientId, vehicleId, serviceId, startsAt, notes } = parsed.data;

  const service = await repo.getService(serviceId);
  if (!service || !service.active) {
    throw new NotFoundError(`Servicio ${serviceId} no encontrado o inactivo`);
  }

  if (!isWithinBusinessHours(startsAt, service.durationMinutes)) {
    throw new ValidationError(
      `El horario debe estar dentro del horario de atención (lunes a sábado, ${8}:00 a ${19}:00) y no terminar más tarde`,
    );
  }

  const endsAt = new Date(startsAt.getTime() + service.durationMinutes * 60_000);
  const { from, to } = dayBounds(startsAt);

  const allBays = await repo.listWorkBays();
  let candidateBays = allBays.filter((bay) => bay.category === service.category && !bay.blocked && bay.isActive);
  if (parsed.data.workBayId) {
    candidateBays = candidateBays.filter((bay) => bay.id === parsed.data.workBayId);
    if (candidateBays.length === 0) {
      throw new ValidationError('La bahía indicada no soporta la categoría del servicio o está bloqueada');
    }
  }

  for (const bay of candidateBays) {
    const busy = await repo.listActiveAppointments(bay.id, from, to);
    const blocks = await repo.listBayBlocks(bay.id, from, to);
    const free =
      !busy.some(
        (appointment) => startsAt < appointment.endsAt && appointment.startsAt < endsAt,
      ) && !blocksOverlap(startsAt, endsAt, blocks);
    if (free) {
      const appointment = await repo.createAppointment({
        clientId,
        vehicleId,
        serviceId,
        workBayId: bay.id,
        startsAt,
        endsAt,
        ...(notes !== undefined ? { notes } : {}),
      });
      await repo.audit(
        auditEntry(auditMeta, 'appointment.create', 'appointment', appointment.id, {
          serviceId,
          workBayId: bay.id,
          startsAt: startsAt.toISOString(),
        }),
      );
      return appointment;
    }
  }

  throw new ConflictError('No hay bahías disponibles en ese horario para la categoría del servicio');
}

export async function transitionAppointment(
  repo: BookingRepo,
  input: unknown,
  auditMeta?: AuditMeta,
): Promise<AppointmentRow> {
  const parsed = transitionSchema.safeParse(input);
  if (!parsed.success) fail(parsed.error);
  const { appointmentId, to } = parsed.data;

  const appointment = await repo.getAppointment(appointmentId);
  if (!appointment) {
    throw new NotFoundError(`Turno ${appointmentId} no encontrado`);
  }

  if (!canTransition(appointment.status, to)) {
    throw new ConflictError(`Transición inválida: ${appointment.status} → ${to}`);
  }

  const updated = await repo.updateStatus(appointmentId, to as AppointmentStatus);
  await repo.audit(
    auditEntry(auditMeta, 'appointment.transition', 'appointment', appointmentId, {
      from: appointment.status,
      to,
    }),
  );
  return updated;
}

const NOTE_GAP_MINUTES = 15;

export async function createNoteBooking(
  repo: BookingRepo,
  input: unknown,
  auditMeta?: AuditMeta,
): Promise<AppointmentRow[]> {
  const parsed = createNoteBookingSchema.safeParse(input);
  if (!parsed.success) fail(parsed.error);
  const { clientId, vehicleId, workBayId, startsAt, items } = parsed.data;

  const bays = await repo.listWorkBays();
  const bay = bays.find((candidate) => candidate.id === workBayId);
  if (!bay || !bay.isActive || bay.blocked) {
    throw new ValidationError('La bahía indicada no está disponible');
  }

  const segments: Array<{ serviceId: string; startsAt: Date; endsAt: Date }> = [];
  let cursor = new Date(startsAt);

  for (const [index, item] of items.entries()) {
    const service = await repo.getService(item.serviceId);
    if (!service || !service.active) {
      throw new NotFoundError(`Servicio ${item.serviceId} no encontrado o inactivo`);
    }
    if (service.category !== bay.category) {
      throw new ValidationError(`El servicio ${service.name} no corresponde a ${bay.name}`);
    }
    if (index > 0) {
      cursor = new Date(cursor.getTime() + NOTE_GAP_MINUTES * 60_000);
    }
    if (!isWithinBusinessHours(cursor, service.durationMinutes)) {
      throw new ValidationError('La secuencia de servicios excede el horario de atención');
    }
    const endsAt = new Date(cursor.getTime() + service.durationMinutes * 60_000);
    segments.push({ serviceId: service.id, startsAt: new Date(cursor), endsAt });
    cursor = endsAt;
  }

  const created = await repo.createSequentialAppointments({
    clientId,
    vehicleId,
    workBayId,
    items: segments,
  });
  await repo.audit(
    auditEntry(auditMeta, 'note.booking.create', 'appointment', created[0]?.id ?? null, {
      workBayId,
      serviceIds: segments.map((segment) => segment.serviceId),
      startsAt: startsAt.toISOString(),
    }),
  );
  return created;
}
