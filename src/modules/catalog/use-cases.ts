import { z } from 'zod';
import { ValidationError } from '../../core/errors';
import type { AuditEntry } from '../../core/audit';
import { createServiceSchema, createWorkBaySchema, setBayActiveSchema, bayBlockSchema, updateServiceSchema } from './schemas';
import type { CatalogRepo, ServiceCategory, ServiceRow, WorkBayRow, BayBlockRow } from './types';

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

export async function setWorkBayActive(
  repo: CatalogRepo,
  input: unknown,
  auditMeta?: AuditMeta,
): Promise<WorkBayRow> {
  const parsed = setBayActiveSchema.safeParse(input);
  if (!parsed.success) fail(parsed.error);
  const bay = await repo.setBayActive(parsed.data.bayId, parsed.data.isActive);
  await repo.audit(auditEntry(auditMeta, 'work_bay.active', 'work_bay', bay.id, { isActive: bay.isActive }));
  return bay;
}

export async function blockBaySlot(
  repo: CatalogRepo,
  input: unknown,
  auditMeta?: AuditMeta,
): Promise<BayBlockRow> {
  const parsed = bayBlockSchema.safeParse(input);
  if (!parsed.success) fail(parsed.error);
  const block = await repo.createBayBlock({
    workBayId: parsed.data.workBayId,
    startsAt: parsed.data.startsAt,
    endsAt: parsed.data.endsAt,
    ...(parsed.data.reason !== undefined ? { reason: parsed.data.reason } : {}),
  });
  await repo.audit(auditEntry(auditMeta, 'bay_block.create', 'bay_block', block.id, {
    workBayId: block.workBayId,
    startsAt: block.startsAt.toISOString(),
    endsAt: block.endsAt.toISOString(),
  }));
  return block;
}

export async function unblockBaySlot(
  repo: CatalogRepo,
  blockId: string,
  auditMeta?: AuditMeta,
): Promise<void> {
  await repo.deleteBayBlock(blockId);
  await repo.audit(auditEntry(auditMeta, 'bay_block.delete', 'bay_block', blockId));
}

export async function listBayBlocks(
  repo: CatalogRepo,
  workBayId: string,
  from: Date,
  to: Date,
): Promise<BayBlockRow[]> {
  return repo.listBayBlocks(workBayId, from, to);
}
