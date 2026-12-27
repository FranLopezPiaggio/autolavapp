import type { AppointmentRow, AppointmentStatus, FreeSlot, ServiceRef, WorkBayRef } from './types';

export const OPENING_HOUR = 8;
export const CLOSING_HOUR = 19;
export const SLOT_STEP_MINUTES = 30;

export const STATUS_FLOW: readonly AppointmentStatus[] = [
  'pendiente',
  'confirmado',
  'en_proceso',
  'listo_para_retirar',
  'entregado',
];

export function isDayOpen(date: Date): boolean {
  return date.getDay() !== 0;
}

export function dayBounds(date: Date): { from: Date; to: Date } {
  const from = new Date(date);
  from.setHours(0, 0, 0, 0);
  const to = new Date(date);
  to.setHours(23, 59, 59, 999);
  return { from, to };
}

export function isWithinBusinessHours(startsAt: Date, durationMinutes: number): boolean {
  if (!isDayOpen(startsAt)) return false;
  const endsAt = new Date(startsAt.getTime() + durationMinutes * 60_000);
  if (startsAt.getHours() < OPENING_HOUR) return false;
  if (endsAt.getHours() > CLOSING_HOUR) return false;
  if (endsAt.getHours() === CLOSING_HOUR && endsAt.getMinutes() > 0) return false;
  return true;
}

export function slotsOverlap(aStart: Date, aEnd: Date, bStart: Date, bEnd: Date): boolean {
  return aStart < bEnd && bStart < aEnd;
}

export function canTransition(from: AppointmentStatus, to: AppointmentStatus): boolean {
  if (to === 'cancelado') return from === 'pendiente' || from === 'confirmado';
  const fromIndex = STATUS_FLOW.indexOf(from);
  const toIndex = STATUS_FLOW.indexOf(to);
  return toIndex !== -1 && fromIndex !== -1 && toIndex === fromIndex + 1;
}

export interface BayBlockRef {
  workBayId?: string | undefined;
  startsAt: Date;
  endsAt: Date;
}

export function blocksOverlap(startsAt: Date, endsAt: Date, blocks: BayBlockRef[]): boolean {
  return blocks.some((block) => slotsOverlap(startsAt, endsAt, block.startsAt, block.endsAt));
}

export function candidateBays(workBays: WorkBayRef[], service: ServiceRef): WorkBayRef[] {
  return workBays.filter((bay) => bay.category === service.category && !bay.blocked && bay.isActive);
}

export function calculateFreeSlots(input: {
  service: ServiceRef;
  workBays: WorkBayRef[];
  appointments: AppointmentRow[];
  bayBlocks?: BayBlockRef[] | undefined;
  day: Date;
}): FreeSlot[] {
  const { service, workBays, appointments, day } = input;
  if (!isDayOpen(day)) return [];

  const active = appointments.filter((appointment) => appointment.status !== 'cancelado');
  const blocks = input.bayBlocks ?? [];
  const bays = candidateBays(workBays, service);
  const durationMs = service.durationMinutes * 60_000;
  const slots: FreeSlot[] = [];

  const cursor = new Date(day);
  cursor.setHours(OPENING_HOUR, 0, 0, 0);

  while (cursor.getHours() < CLOSING_HOUR) {
    const startsAt = new Date(cursor);
    const endsAt = new Date(startsAt.getTime() + durationMs);
    if (endsAt.getHours() > CLOSING_HOUR || (endsAt.getHours() === CLOSING_HOUR && endsAt.getMinutes() > 0)) break;

    const bay = bays.find((b) =>
      !active.some(
        (appointment) =>
          appointment.workBayId === b.id && slotsOverlap(startsAt, endsAt, appointment.startsAt, appointment.endsAt),
      ) && !blocks.some(
        (block) =>
          (block.workBayId === undefined || block.workBayId === b.id) &&
          slotsOverlap(startsAt, endsAt, block.startsAt, block.endsAt),
      ),
    );
    if (bay) slots.push({ startsAt, endsAt, workBayId: bay.id });

    cursor.setMinutes(cursor.getMinutes() + SLOT_STEP_MINUTES);
  }

  return slots;
}
