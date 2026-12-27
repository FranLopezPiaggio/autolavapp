import { z } from 'zod';
import { ValidationError, NotFoundError } from '../../core/errors';
import type { AuditEntry } from '../../core/audit';
import { registerClientWithVehicleSchema, upsertClientSchema, upsertVehicleSchema, vehicleHistorySchema } from './schemas';
import { normalizePlate } from './plate';
import type { CrmRepo } from './types';
import type { AppointmentWithService, ClientRow, VehicleRow, VehicleWithClient } from './types';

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

export { normalizePlate } from './plate';
export { detectPlateFormat } from './plate';
export type { PlateFormat, BodyType } from './plate';

export async function upsertClient(repo: CrmRepo, input: unknown, auditMeta?: AuditMeta): Promise<ClientRow> {
  const parsed = upsertClientSchema.safeParse(input);
  if (!parsed.success) fail(parsed.error);

  const existing = await repo.findClientByPhone(parsed.data.phone);
  if (existing) return existing;

  const client = await repo.createClient({
    fullName: parsed.data.fullName,
    phone: parsed.data.phone,
    ...(parsed.data.email !== undefined ? { email: parsed.data.email } : {}),
  });
  await repo.audit(auditEntry(auditMeta, 'client.create', 'client', client.id, { phone: client.phone }));
  return client;
}

export async function upsertVehicle(repo: CrmRepo, input: unknown, auditMeta?: AuditMeta): Promise<VehicleRow> {
  const parsed = upsertVehicleSchema.safeParse(input);
  if (!parsed.success) fail(parsed.error);
  const plate = normalizePlate(parsed.data.plate);

  const existing = await repo.findVehicleByPlate(plate);
  if (existing) {
    const patch: Parameters<CrmRepo['updateVehicle']>[1] = {};
    if (parsed.data.clientId && parsed.data.clientId !== existing.clientId) patch.clientId = parsed.data.clientId;
    if (parsed.data.brand !== undefined) patch.brand = parsed.data.brand;
    if (parsed.data.model !== undefined) patch.model = parsed.data.model;
    if (parsed.data.year !== undefined) patch.year = parsed.data.year;
    if (parsed.data.colorHex !== undefined) patch.colorHex = parsed.data.colorHex;
    if (parsed.data.bodyType !== undefined) patch.bodyType = parsed.data.bodyType;
    if (parsed.data.model3dKey !== undefined) patch.model3dKey = parsed.data.model3dKey;
    if (Object.keys(patch).length > 0) await repo.updateVehicle(existing.id, patch);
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
    ...(parsed.data.year !== undefined ? { year: parsed.data.year } : {}),
    ...(parsed.data.colorHex !== undefined ? { colorHex: parsed.data.colorHex } : {}),
    ...(parsed.data.bodyType !== undefined ? { bodyType: parsed.data.bodyType } : {}),
    ...(parsed.data.model3dKey !== undefined ? { model3dKey: parsed.data.model3dKey } : {}),
  });
  await repo.audit(auditEntry(auditMeta, 'vehicle.create', 'vehicle', vehicle.id, { plate }));
  return vehicle;
}

export async function registerClientWithVehicle(
  repo: CrmRepo,
  input: unknown,
  auditMeta?: AuditMeta,
): Promise<VehicleWithClient> {
  const parsed = registerClientWithVehicleSchema.safeParse(input);
  if (!parsed.success) fail(parsed.error);
  const client = await upsertClient(repo, parsed.data, auditMeta);
  const vehicle = await upsertVehicle(repo, { ...parsed.data, clientId: client.id }, auditMeta);
  return { client, vehicle };
}

export async function listClientVehicles(repo: CrmRepo, clientId: string): Promise<VehicleRow[]> {
  const client = await repo.getClient(clientId);
  if (!client) throw new NotFoundError(`Cliente ${clientId} no encontrado`);
  return repo.listVehiclesByClient(clientId);
}

export async function getVehicleByPlate(repo: CrmRepo, input: unknown): Promise<VehicleWithClient> {
  const parsed = vehicleHistorySchema.safeParse(typeof input === 'string' ? { plate: input } : input);
  if (!parsed.success) fail(parsed.error);
  const vehicle = await repo.findVehicleByPlate(parsed.data.plate);
  if (!vehicle) throw new NotFoundError(`No existe un vehículo con la patente ${parsed.data.plate}`);
  const client = await repo.getClient(vehicle.clientId);
  if (!client) throw new NotFoundError(`Cliente del vehículo ${parsed.data.plate} no encontrado`);
  return { vehicle, client };
}

export async function getVehicleHistory(
  repo: CrmRepo,
  input: unknown,
  auditMeta?: AuditMeta,
): Promise<{ plate: string; appointments: AppointmentWithService[] }> {
  const parsed = vehicleHistorySchema.safeParse(input);
  if (!parsed.success) fail(parsed.error);

  const vehicle = await repo.findVehicleByPlate(parsed.data.plate);
  if (!vehicle) {
    throw new NotFoundError(`No existe un vehículo con la patente ${parsed.data.plate}`);
  }

  const appointments = await repo.listAppointmentsByVehicle(vehicle.id);
  return { plate: vehicle.plate, appointments };
}

export async function searchClients(repo: CrmRepo, input: unknown): Promise<ClientRow[]> {
  const parsed = z.object({ query: z.string().min(2).max(80) }).safeParse(
    typeof input === 'string' ? { query: input } : input,
  );
  if (!parsed.success) fail(parsed.error);
  return repo.searchClients(parsed.data.query);
}
