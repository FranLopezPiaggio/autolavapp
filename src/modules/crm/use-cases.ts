import { z } from 'zod';
import { ValidationError, NotFoundError } from '../../core/errors';
import type { AuditEntry } from '../../core/audit';
import { upsertClientSchema, upsertVehicleSchema, vehicleHistorySchema } from './schemas';
import type { CrmRepo } from './types';
import type { AppointmentWithService, ClientRow, VehicleRow } from './types';

type AuditMeta = Partial<Omit<AuditEntry, 'action' | 'entityType' | 'entityId'>>;

function auditEntry(meta: AuditMeta | undefined, action: string, entityType: string, entityId: string | null, payload?: unknown): AuditEntry {
  return {
    actor: meta?.actor ?? 'crm',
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

function normalizePlate(plate: string): string {
  return plate.trim().toUpperCase();
}

export async function upsertClient(repo: CrmRepo, input: unknown, auditMeta?: AuditMeta): Promise<ClientRow> {
  const parsed = upsertClientSchema.safeParse(input);
  if (!parsed.success) fail(parsed.error);

  const existing = await repo.findClientByPhone(parsed.data.phone);
  if (existing) return existing;

  const client = await repo.createClient(parsed.data);
  await repo.audit(auditEntry(auditMeta, 'client.create', 'client', client.id, { phone: client.phone }));
  return client;
}

export async function upsertVehicle(repo: CrmRepo, input: unknown, auditMeta?: AuditMeta): Promise<VehicleRow> {
  const parsed = upsertVehicleSchema.safeParse(input);
  if (!parsed.success) fail(parsed.error);
  const plate = normalizePlate(parsed.data.plate);

  const existing = await repo.findVehicleByPlate(plate);
  if (existing) {
    if (parsed.data.clientId && parsed.data.clientId !== existing.clientId) {
      await repo.updateVehicle(existing.id, { clientId: parsed.data.clientId });
    }
    if (parsed.data.brand || parsed.data.model) {
      await repo.updateVehicle(existing.id, {
        ...(parsed.data.brand ? { brand: parsed.data.brand } : {}),
        ...(parsed.data.model ? { model: parsed.data.model } : {}),
      });
    }
    await repo.audit(auditEntry(auditMeta, 'vehicle.reuse', 'vehicle', existing.id, { plate }));
    return (await repo.findVehicleByPlate(plate))!;
  }

  if (!parsed.data.clientId) {
    throw new ValidationError('Para crear un vehículo nuevo se requiere clientId');
  }
  const vehicle = await repo.createVehicle({
    clientId: parsed.data.clientId,
    plate,
    ...(parsed.data.brand !== undefined ? { brand: parsed.data.brand } : {}),
    ...(parsed.data.model !== undefined ? { model: parsed.data.model } : {}),
  });
  await repo.audit(auditEntry(auditMeta, 'vehicle.create', 'vehicle', vehicle.id, { plate }));
  return vehicle;
}

export async function getVehicleHistory(
  repo: CrmRepo,
  input: unknown,
  auditMeta?: AuditMeta,
): Promise<{ plate: string; appointments: AppointmentWithService[] }> {
  const parsed = vehicleHistorySchema.safeParse(input);
  if (!parsed.success) fail(parsed.error);
  const plate = normalizePlate(parsed.data.plate);

  const vehicle = await repo.findVehicleByPlate(plate);
  if (!vehicle) {
    throw new NotFoundError(`No existe un vehículo con la patente ${plate}`);
  }

  const appointments = await repo.listAppointmentsByVehicle(vehicle.id);
  return { plate: vehicle.plate, appointments };
}
