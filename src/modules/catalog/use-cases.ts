import { z } from 'zod';
import { ValidationError } from '../../core/errors';
import type { AuditEntry } from '../../core/audit';
import { createServiceSchema, createWorkBaySchema, updateServiceSchema } from './schemas';
import type { CatalogRepo, ServiceCategory, ServiceRow, WorkBayRow } from './types';

type AuditMeta = Partial<Omit<AuditEntry, 'action' | 'entityType' | 'entityId'>>;

function auditEntry(meta: AuditMeta | undefined, action: string, entityType: string, entityId: string | null, payload?: unknown): AuditEntry {
  return {
    actor: meta?.actor ?? 'catalog',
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

export async function createService(repo: CatalogRepo, input: unknown, auditMeta?: AuditMeta): Promise<ServiceRow> {
  const parsed = createServiceSchema.safeParse(input);
  if (!parsed.success) fail(parsed.error);
  const service = await repo.createService({
    ...parsed.data,
    description: parsed.data.description ?? undefined,
    basePrice: parsed.data.basePrice.toFixed(2),
  });
  await repo.audit(auditEntry(auditMeta, 'service.create', 'service', service.id, { name: service.name }));
  return service;
}

const updateSchema = updateServiceSchema.extend({ id: z.uuid() });

export async function updateService(repo: CatalogRepo, input: unknown, auditMeta?: AuditMeta): Promise<ServiceRow> {
  const parsed = updateSchema.safeParse(input);
  if (!parsed.success) fail(parsed.error);
  const { id, basePrice, description, ...rest } = parsed.data;
  const service = await repo.updateService(id, {
    ...rest,
    ...(description !== undefined ? { description } : {}),
    ...(basePrice !== undefined ? { basePrice: basePrice.toFixed(2) } : {}),
  });
  await repo.audit(auditEntry(auditMeta, 'service.update', 'service', id, parsed.data));
  return service;
}

export async function listServices(repo: CatalogRepo, category?: ServiceCategory): Promise<ServiceRow[]> {
  return repo.listServices(category);
}

export async function createWorkBay(repo: CatalogRepo, input: unknown, auditMeta?: AuditMeta): Promise<WorkBayRow> {
  const parsed = createWorkBaySchema.safeParse(input);
  if (!parsed.success) fail(parsed.error);
  const bay = await repo.createWorkBay(parsed.data);
  await repo.audit(auditEntry(auditMeta, 'work_bay.create', 'work_bay', bay.id, { name: bay.name, category: bay.category }));
  return bay;
}

export async function listWorkBays(repo: CatalogRepo): Promise<WorkBayRow[]> {
  return repo.listWorkBays();
}

export async function setBayBlocked(repo: CatalogRepo, bayId: string, blocked: boolean, auditMeta?: AuditMeta): Promise<WorkBayRow> {
  const bay = await repo.setBayBlocked(bayId, blocked);
  await repo.audit(auditEntry(auditMeta, blocked ? 'work_bay.block' : 'work_bay.unblock', 'work_bay', bayId, { name: bay.name }));
  return bay;
}
