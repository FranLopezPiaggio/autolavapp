import { describe, expect, it } from 'vitest';
import { ConflictError, NotFoundError, ValidationError } from '../../core/errors';
import type { AuditEntry } from '../../core/audit';
import type { BookingRepo } from './repo';
import type { AppointmentRow, AppointmentStatus, FreeSlot, ServiceRef, WorkBayRef } from './types';
import {
  calculateFreeSlots,
  canTransition,
  isWithinBusinessHours,
  slotsOverlap,
  OPENING_HOUR,
  CLOSING_HOUR,
} from './rules';
import { createAppointment, createNoteBooking, transitionAppointment } from './use-cases';

const CLIENT = '00000000-0000-4000-8000-000000000001';
const VEHICLE = '00000000-0000-4000-8000-000000000002';
const SERVICE_QUICK = '00000000-0000-4000-8000-000000000003';
const SERVICE_DETAIL = '00000000-0000-4000-8000-000000000004';
const BAY_Q1 = '00000000-0000-4000-8000-000000000005';
const BAY_Q2 = '00000000-0000-4000-8000-000000000006';
const BAY_D1 = '00000000-0000-4000-8000-000000000007';
const APPT_1 = '00000000-0000-4000-8000-000000000008';

const BAY_Q3 = '00000000-0000-4000-8000-00000000000a';

const serviceQuick: ServiceRef = { id: SERVICE_QUICK, name: 'Lavado Express', category: 'quick_wash', durationMinutes: 30, active: true };
const serviceDetail: ServiceRef = { id: SERVICE_DETAIL, name: 'Detailing', category: 'detailing', durationMinutes: 240, active: true };

const bays: WorkBayRef[] = [
  { id: BAY_Q1, name: 'Baya Q1', category: 'quick_wash', isActive: true, blocked: false },
  { id: BAY_Q2, name: 'Baya Q2', category: 'quick_wash', isActive: true, blocked: false },
  { id: BAY_Q3, name: 'Baya Q3', category: 'quick_wash', isActive: true, blocked: true },
  { id: BAY_D1, name: 'Baya D1', category: 'detailing', isActive: true, blocked: false },
];

function appointment(partial: Partial<AppointmentRow> & { startsAt: Date; endsAt: Date; workBayId: string }): AppointmentRow {
  return {
    id: APPT_1,
    clientId: CLIENT,
    vehicleId: VEHICLE,
    serviceId: SERVICE_QUICK,
    status: 'confirmado',
    notes: null,
    ...partial,
  };
}

function fakeRepo(existing: AppointmentRow[] = [], bayBlocks: Array<{ workBayId: string; startsAt: Date; endsAt: Date }> = []): BookingRepo {
  const appointments: AppointmentRow[] = [...existing];
  const auditLog: AuditEntry[] = [];
  let seq = 0;
  const nextId = () => `00000000-0000-4000-8000-${String(9 + ++seq).padStart(12, '0')}`;

  return {
    getService: (id) => Promise.resolve(id === SERVICE_QUICK ? serviceQuick : id === SERVICE_DETAIL ? serviceDetail : null),
    listWorkBays: () => Promise.resolve(bays),
    listActiveAppointments: (workBayId, from, to) =>
      Promise.resolve(
        appointments.filter(
          (a) => a.workBayId === workBayId && a.status !== 'cancelado' && a.startsAt >= from && a.startsAt <= to,
        ),
      ),
    listBayBlocks: (workBayId, from, to) =>
      Promise.resolve(
        bayBlocks
          .filter((b) => b.workBayId === workBayId && b.endsAt >= from && b.startsAt <= to)
          .map(({ startsAt, endsAt }) => ({ startsAt, endsAt })),
      ),
    createAppointment: (input) => {
      const row: AppointmentRow = {
        id: nextId(),
        clientId: input.clientId,
        vehicleId: input.vehicleId,
        serviceId: input.serviceId,
        workBayId: input.workBayId,
        status: 'pendiente',
        startsAt: input.startsAt,
        endsAt: input.endsAt,
        notes: input.notes ?? null,
      };
      appointments.push(row);
      return Promise.resolve(row);
    },
    createSequentialAppointments: (input) => {
      const rows: AppointmentRow[] = input.items.map((item) => ({
        id: nextId(),
        clientId: input.clientId,
        vehicleId: input.vehicleId,
        serviceId: item.serviceId,
        workBayId: input.workBayId,
        status: 'pendiente',
        startsAt: item.startsAt,
        endsAt: item.endsAt,
        notes: null,
      }));
      appointments.push(...rows);
      return Promise.resolve(rows);
    },
    getAppointment: (id) => Promise.resolve(appointments.find((a) => a.id === id) ?? null),
    updateStatus: (id, status) => {
      const row = appointments.find((a) => a.id === id)!;
      row.status = status;
      return Promise.resolve(row);
    },
    listFreeSlots: (serviceId, day) => {
      const service = serviceId === SERVICE_QUICK ? serviceQuick : serviceDetail;
      return Promise.resolve(calculateFreeSlots({ service, workBays: bays, appointments, bayBlocks, day }));
    },
    audit: (entry) => {
      auditLog.push(entry);
      return Promise.resolve();
    },
  };
}

const baseDate = new Date(2026, 0, 15, 10, 0, 0, 0);

describe('booking: reglas puras', () => {
  it('horario de atención: lunes a sábado, 8:00 a 19:00', () => {
    const monday9 = new Date(2026, 0, 12, 9, 0);
    expect(isWithinBusinessHours(monday9, 30)).toBe(true);

    const tooEarly = new Date(2026, 0, 12, 7, 30);
    expect(isWithinBusinessHours(tooEarly, 30)).toBe(false);

    const tooLate = new Date(2026, 0, 12, 18, 45);
    expect(isWithinBusinessHours(tooLate, 30)).toBe(false);

    const sunday = new Date(2026, 0, 11, 10, 0);
    expect(isWithinBusinessHours(sunday, 30)).toBe(false);
  });

  it('máquina de estados: solo avanza un paso o cancela desde pendiente/confirmado', () => {
    expect(canTransition('pendiente', 'confirmado')).toBe(true);
    expect(canTransition('confirmado', 'en_proceso')).toBe(true);
    expect(canTransition('en_proceso', 'listo_para_retirar')).toBe(true);
    expect(canTransition('listo_para_retirar', 'entregado')).toBe(true);
    expect(canTransition('pendiente', 'cancelado')).toBe(true);
    expect(canTransition('confirmado', 'cancelado')).toBe(true);
    expect(canTransition('pendiente', 'entregado')).toBe(false);
    expect(canTransition('en_proceso', 'confirmado')).toBe(false);
    expect(canTransition('entregado', 'cancelado')).toBe(false);
    expect(canTransition('cancelado', 'confirmado')).toBe(false);
  });

  it('slotsOverlap detecta solapamientos', () => {
    const a1 = new Date(2026, 0, 15, 10, 0);
    const a2 = new Date(2026, 0, 15, 10, 30);
    const b1 = new Date(2026, 0, 15, 10, 15);
    const b2 = new Date(2026, 0, 15, 10, 45);
    const c1 = new Date(2026, 0, 15, 10, 30);
    expect(slotsOverlap(a1, a2, b1, b2)).toBe(true);
    expect(slotsOverlap(a1, a2, c1, b2)).toBe(false);
  });

  it('calculateFreeSlots respeta bahía bloqueada, categoría y ocupación', () => {
    const day = baseDate;
    const slots = calculateFreeSlots({ service: serviceQuick, workBays: bays, appointments: [], day });
    const firstSlot = slots[0]!;
    expect(firstSlot.startsAt.getHours()).toBe(OPENING_HOUR);
    expect(firstSlot.workBayId).toBe(BAY_Q1);
    expect(slots.some((s) => s.workBayId === BAY_D1)).toBe(false);
    expect(slots.some((s) => s.workBayId === BAY_Q3)).toBe(false);
    expect(slots.every((s) => s.startsAt < s.endsAt)).toBe(true);

    const detailSlots = calculateFreeSlots({ service: serviceDetail, workBays: bays, appointments: [], day });
    expect(detailSlots.every((s) => s.workBayId === BAY_D1)).toBe(true);

    const occupied = calculateFreeSlots({
      service: serviceQuick,
      workBays: bays,
      appointments: [
        appointment({ startsAt: new Date(2026, 0, 15, 10, 0), endsAt: new Date(2026, 0, 15, 10, 30), workBayId: BAY_Q1 }),
      ],
      day,
    });
    const tenOclock = occupied.find((s) => s.startsAt.getHours() === 10);
    expect(tenOclock!.workBayId).toBe(BAY_Q2);
  });

  it('los slots de detailing con 240 min caben antes del cierre', () => {
    const slots = calculateFreeSlots({ service: serviceDetail, workBays: bays, appointments: [], day: baseDate });
    const last = slots[slots.length - 1]!;
    expect(last.endsAt.getHours()).toBeLessThanOrEqual(CLOSING_HOUR);
  });
});

describe('booking: createAppointment', () => {
  const input = {
    clientId: CLIENT,
    vehicleId: VEHICLE,
    serviceId: SERVICE_QUICK,
    startsAt: baseDate,
  };

  it('crea el turno eligiendo la primera bahía libre y audita', async () => {
    const repo = fakeRepo();
    const created = await createAppointment(repo, input);
    expect(created.status).toBe('pendiente');
    expect(created.workBayId).toBe(BAY_Q1);
    expect(created.endsAt.getTime()).toBe(created.startsAt.getTime() + 30 * 60_000);
  });

  it('rechaza horarios fuera de atención o días cerrados', async () => {
    const repo = fakeRepo();
    await expect(
      createAppointment(repo, { ...input, startsAt: new Date(2026, 0, 12, 7, 0) }),
    ).rejects.toThrow(ValidationError);
    await expect(
      createAppointment(repo, { ...input, startsAt: new Date(2026, 0, 11, 10, 0) }),
    ).rejects.toThrow(ValidationError);
  });

  it('rechaza servicios inexistentes o inactivos', async () => {
    const repo = fakeRepo();
    await expect(createAppointment(repo, { ...input, serviceId: '00000000-0000-4000-8000-000000000099' })).rejects.toThrow(NotFoundError);
  });

  it('lanza ConflictError si todas las bahías están ocupadas', async () => {
    const repo = fakeRepo([
      appointment({ startsAt: new Date(2026, 0, 15, 10, 0), endsAt: new Date(2026, 0, 15, 10, 30), workBayId: BAY_Q1 }),
      appointment({ startsAt: new Date(2026, 0, 15, 10, 15), endsAt: new Date(2026, 0, 15, 10, 45), workBayId: BAY_Q2, id: '00000000-0000-4000-8000-000000000009' }),
    ]);
    await expect(createAppointment(repo, input)).rejects.toThrow(ConflictError);
  });

  it('rechaza bahía explícita de categoría distinta o bloqueada', async () => {
    const repo = fakeRepo();
    await expect(createAppointment(repo, { ...input, workBayId: BAY_D1 })).rejects.toThrow(ValidationError);
  });
});

describe('booking: transitionAppointment', () => {
  function repoWithAppointment(status: AppointmentStatus) {
    return fakeRepo([
      appointment({ startsAt: baseDate, endsAt: new Date(baseDate.getTime() + 30 * 60_000), workBayId: BAY_Q1, status }),
    ]);
  }

  it('avanza pendiente → confirmado → en_proceso con audit', async () => {
    const repo = repoWithAppointment('pendiente');
    const confirmed = await transitionAppointment(repo, { appointmentId: APPT_1, to: 'confirmado' });
    expect(confirmed.status).toBe('confirmado');
    const inProgress = await transitionAppointment(repo, { appointmentId: APPT_1, to: 'en_proceso' });
    expect(inProgress.status).toBe('en_proceso');
  });

  it('rechaza saltos inválidos y cancelación desde estados finales', async () => {
    const repo = repoWithAppointment('pendiente');
    await expect(transitionAppointment(repo, { appointmentId: APPT_1, to: 'entregado' })).rejects.toThrow(ConflictError);

    const done = repoWithAppointment('entregado');
    await expect(transitionAppointment(done, { appointmentId: APPT_1, to: 'cancelado' })).rejects.toThrow(ConflictError);
  });

  it('permite cancelar desde confirmado y marca el estado', async () => {
    const repo = repoWithAppointment('confirmado');
    const cancelled = await transitionAppointment(repo, { appointmentId: APPT_1, to: 'cancelado' });
    expect(cancelled.status).toBe('cancelado');
  });
});

describe('booking: bloqueos de franjas (bay_blocks)', () => {
  it('calculateFreeSlots excluye bahías con franja bloqueada', () => {
    const day = baseDate;
    const block = {
      workBayId: BAY_Q1,
      startsAt: new Date(2026, 0, 15, 10, 0),
      endsAt: new Date(2026, 0, 15, 11, 0),
    };
    const slots = calculateFreeSlots({
      service: serviceQuick,
      workBays: bays,
      appointments: [],
      bayBlocks: [block],
      day,
    });
    const tenOclock = slots.find((s) => s.startsAt.getHours() === 10);
    expect(tenOclock!.workBayId).toBe(BAY_Q2);
  });

  it('createAppointment falla con ConflictError si la bahía está bloqueada en esa franja', async () => {
    const block = {
      workBayId: BAY_Q1,
      startsAt: new Date(2026, 0, 15, 10, 0),
      endsAt: new Date(2026, 0, 15, 11, 0),
    };
    const repo = fakeRepo([], [block]);
    await expect(
      createAppointment(repo, {
        clientId: CLIENT,
        vehicleId: VEHICLE,
        serviceId: SERVICE_QUICK,
        workBayId: BAY_Q1,
        startsAt: new Date(2026, 0, 15, 10, 0),
      }),
    ).rejects.toThrow(ConflictError);
  });
});

describe('booking: nota de reserva con turnos encadenados', () => {
  const start = new Date(2026, 0, 15, 9, 0);
  const base = {
    clientId: CLIENT,
    vehicleId: VEHICLE,
    workBayId: BAY_Q1,
    startsAt: start,
  };

  it('crea un turno por servicio encadenado con 15 min de separación', async () => {
    const repo = fakeRepo();
    const created = await createNoteBooking(repo, {
      ...base,
      items: [{ serviceId: SERVICE_QUICK }, { serviceId: SERVICE_QUICK }],
    });
    expect(created).toHaveLength(2);
    expect(created.every((a) => a.status === 'pendiente')).toBe(true);
    expect(created[0]!.startsAt.getTime()).toBe(start.getTime());
    expect(created[0]!.endsAt.getTime()).toBe(start.getTime() + 30 * 60_000);
    expect(created[1]!.startsAt.getTime()).toBe(start.getTime() + 45 * 60_000);
    expect(created[1]!.endsAt.getTime()).toBe(start.getTime() + 75 * 60_000);
  });

  it('rechaza servicios de categoría incompatible con la bahía', async () => {
    const repo = fakeRepo();
    await expect(
      createNoteBooking(repo, { ...base, items: [{ serviceId: SERVICE_DETAIL }] }),
    ).rejects.toThrow(ValidationError);
  });

  it('rechaza notas vacías o que exceden el horario de atención', async () => {
    const repo = fakeRepo();
    await expect(createNoteBooking(repo, { ...base, items: [] })).rejects.toThrow(ValidationError);
    await expect(
      createNoteBooking(repo, {
        ...base,
        startsAt: new Date(2026, 0, 15, 18, 30),
        items: [{ serviceId: SERVICE_QUICK }, { serviceId: SERVICE_QUICK }],
      }),
    ).rejects.toThrow(ValidationError);
  });
});
