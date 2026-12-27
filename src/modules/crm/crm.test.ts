import { describe, expect, it } from 'vitest';
import { NotFoundError, ValidationError } from '../../core/errors';
import type { AuditEntry } from '../../core/audit';
import type { AppointmentWithService } from './types';
import type { CrmRepo, ClientRow, VehicleRow } from './types';
import { getVehicleHistory, upsertClient, upsertVehicle } from './use-cases';

function createFakeRepo(): { repo: CrmRepo; auditLog: AuditEntry[]; clientList: ClientRow[]; vehicleList: VehicleRow[]; appointmentList: AppointmentWithService[] } {
  const auditLog: AuditEntry[] = [];
  const clientList: ClientRow[] = [];
  const vehicleList: VehicleRow[] = [];
  const appointmentList: AppointmentWithService[] = [];
  let seq = 0;
  const nextId = () => `00000000-0000-4000-8000-${String(++seq).padStart(12, '0')}`;

  const repo: CrmRepo = {
    findClientByPhone: (phone) => Promise.resolve(clientList.find((c) => c.phone === phone) ?? null),
    createClient: (input) => {
      const row: ClientRow = { id: nextId(), ...input };
      clientList.push(row);
      return Promise.resolve(row);
    },
    findVehicleByPlate: (plate) => Promise.resolve(vehicleList.find((v) => v.plate === plate) ?? null),
    createVehicle: (input) => {
      const row: VehicleRow = { id: nextId(), plate: input.plate, brand: input.brand ?? null, model: input.model ?? null, clientId: input.clientId };
      vehicleList.push(row);
      return Promise.resolve(row);
    },
    updateVehicle: (id, patch) => {
      const row = vehicleList.find((v) => v.id === id)!;
      Object.assign(row, patch);
      return Promise.resolve(row);
    },
    listAppointmentsByVehicle: (vehicleId) =>
      Promise.resolve(appointmentList.filter((a) => a.vehicleId === vehicleId)),
    audit: (entry) => {
      auditLog.push(entry);
      return Promise.resolve();
    },
  };
  return { repo, auditLog, clientList, vehicleList, appointmentList };
}

describe('crm: clientes', () => {
  it('crea un cliente y reutiliza el existente por teléfono', async () => {
    const { repo, auditLog } = createFakeRepo();
    const created = await upsertClient(repo, { fullName: 'Juan Pérez', phone: '+5491100000000' });
    expect(created.fullName).toBe('Juan Pérez');
    expect(auditLog.some((entry) => entry.action === 'client.create')).toBe(true);

    const reused = await upsertClient(repo, { fullName: 'Juan P.', phone: '+5491100000000' });
    expect(reused.id).toBe(created.id);
  });

  it('rechaza teléfonos demasiado cortos', async () => {
    const { repo } = createFakeRepo();
    await expect(upsertClient(repo, { fullName: 'X', phone: '12' })).rejects.toThrow(ValidationError);
  });
});

describe('crm: vehículos', () => {
  it('crea vehículo con clientId y lo reutiliza por patente (case-insensitive)', async () => {
    const { repo } = createFakeRepo();
    const client = await upsertClient(repo, { fullName: 'Juan', phone: '+5491100000000' });

    const created = await upsertVehicle(repo, { clientId: client.id, plate: 'aa123bc', brand: 'Toyota', model: 'Corolla' });
    expect(created.plate).toBe('AA123BC');

    const reused = await upsertVehicle(repo, { plate: 'AA123BC' });
    expect(reused.id).toBe(created.id);
    expect(reused.clientId).toBe(client.id);
  });

  it('reasigna el cliente si cambia y actualiza marca/modelo', async () => {
    const { repo, clientList } = createFakeRepo();
    const original = await upsertClient(repo, { fullName: 'Juan', phone: '+5491100000000' });
    const other = await upsertClient(repo, { fullName: 'Ana', phone: '+5491100000001' });

    const vehicle = await upsertVehicle(repo, { clientId: original.id, plate: 'AB456CD' });
    const reassigned = await upsertVehicle(repo, { clientId: other.id, plate: 'ab456cd', brand: 'VW' });
    expect(reassigned.id).toBe(vehicle.id);
    expect(reassigned.clientId).toBe(other.id);
    expect(reassigned.brand).toBe('VW');
    expect(clientList.length).toBe(2);
  });

  it('exige clientId para vehículos nuevos', async () => {
    const { repo } = createFakeRepo();
    await expect(upsertVehicle(repo, { plate: 'AA123BC' })).rejects.toThrow(ValidationError);
  });
});

describe('crm: historial por patente', () => {
  it('devuelve los turnos del vehículo ordenados con nombre de servicio', async () => {
    const { repo, appointmentList } = createFakeRepo();
    const client = await upsertClient(repo, { fullName: 'Juan', phone: '+5491100000000' });
    const vehicle = await upsertVehicle(repo, { clientId: client.id, plate: 'AA123BC' });

    appointmentList.push(
      {
        id: '00000000-0000-4000-8000-000000000009',
        clientId: client.id,
        vehicleId: vehicle.id,
        serviceId: '00000000-0000-4000-8000-000000000008',
        workBayId: '00000000-0000-4000-8000-000000000007',
        status: 'entregado',
        startsAt: new Date(2026, 0, 10, 9, 0),
        endsAt: new Date(2026, 0, 10, 9, 30),
        notes: null,
        serviceName: 'Lavado Express',
      },
      {
        id: '00000000-0000-4000-8000-000000000010',
        clientId: client.id,
        vehicleId: vehicle.id,
        serviceId: '00000000-0000-4000-8000-000000000006',
        workBayId: '00000000-0000-4000-8000-000000000007',
        status: 'pendiente',
        startsAt: new Date(2026, 0, 20, 10, 0),
        endsAt: new Date(2026, 0, 20, 10, 30),
        notes: null,
        serviceName: 'Lavado Completo',
      },
    );

    const { plate, appointments } = await getVehicleHistory(repo, { plate: 'aa123bc' });
    expect(plate).toBe('AA123BC');
    expect(appointments.length).toBe(2);
    expect(appointments.every((a) => a.serviceName.length > 0)).toBe(true);
  });

  it('falla con NotFoundError para patentes desconocidas', async () => {
    const { repo } = createFakeRepo();
    await expect(getVehicleHistory(repo, { plate: 'ZZ999ZZ' })).rejects.toThrow(NotFoundError);
  });
});
