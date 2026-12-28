import { describe, expect, it } from 'vitest';
import { ValidationError } from '../../core/errors';
import type { AuditEntry } from '../../core/audit';
import type { CatalogRepo, ServiceCategory, ServiceRow, WorkBayRow } from './types';
import { createService, createWorkBay, listServices, setBayBlocked, updateService } from './use-cases';

function createFakeRepo(): { repo: CatalogRepo; auditLog: AuditEntry[] } {
  const auditLog: AuditEntry[] = [];
  const serviceList: ServiceRow[] = [];
  const bayList: WorkBayRow[] = [];
  let seq = 0;
  const nextId = () => `00000000-0000-4000-8000-${String(++seq).padStart(12, '0')}`;

  const repo: CatalogRepo = {
    createService: (input) => {
      const row: ServiceRow = {
        id: nextId(),
        name: input.name,
        slug: input.slug ?? null,
        description: input.description ?? null,
        category: input.category,
        durationMinutes: input.durationMinutes,
        basePrice: input.basePrice,
        active: true,
      };
      serviceList.push(row);
      return Promise.resolve(row);
    },
    updateService: (id, patch) => {
      const row = serviceList.find((s) => s.id === id)!;
      Object.assign(row, patch);
      return Promise.resolve(row);
    },
    listServices: (category?: ServiceCategory) =>
      Promise.resolve(category ? serviceList.filter((s) => s.category === category) : serviceList),
    createWorkBay: (input) => {
      const row: WorkBayRow = { id: nextId(), name: input.name, category: input.category, isActive: true, sortOrder: input.sortOrder ?? 0, blocked: false };
      bayList.push(row);
      return Promise.resolve(row);
    },
    listWorkBays: () => Promise.resolve(bayList),
    setBayBlocked: (id, blocked) => {
      const row = bayList.find((b) => b.id === id)!;
      row.blocked = blocked;
      return Promise.resolve(row);
    },
    setBayActive: (id, isActive) => {
      const row = bayList.find((b) => b.id === id)!;
      row.isActive = isActive;
      return Promise.resolve(row);
    },
    listBayBlocks: () => Promise.resolve([]),
    createBayBlock: (input) => Promise.resolve({ id: nextId(), workBayId: input.workBayId, startsAt: input.startsAt, endsAt: input.endsAt, reason: input.reason ?? null }),
    deleteBayBlock: () => Promise.resolve(),
    audit: (entry) => {
      auditLog.push(entry);
      return Promise.resolve();
    },
  };
  return { repo, auditLog };
}

describe('catalog: servicios', () => {
  it('crea un servicio quick_wash con validación Zod', async () => {
    const { repo, auditLog } = createFakeRepo();
    const service = await createService(repo, {
      name: 'Lavado Completo',
      category: 'quick_wash',
      durationMinutes: 60,
      basePrice: 15000,
    });
    expect(service.basePrice).toBe('15000.00');
    expect(auditLog.some((entry) => entry.action === 'service.create')).toBe(true);
  });

  it('rechaza servicios con duración o precio inválidos', async () => {
    const { repo } = createFakeRepo();
    await expect(
      createService(repo, { name: 'X', category: 'quick_wash', durationMinutes: 0, basePrice: 100 }),
    ).rejects.toThrow(ValidationError);
    await expect(
      createService(repo, { name: 'X', category: 'quick_wash', durationMinutes: 30, basePrice: -1 }),
    ).rejects.toThrow(ValidationError);
  });

  it('actualiza precio y lista filtrando por categoría', async () => {
    const { repo } = createFakeRepo();
    const quick = await createService(repo, { name: 'Lavado Express', category: 'quick_wash', durationMinutes: 30, basePrice: 8500 });
    await createService(repo, { name: 'Detailing Completo', category: 'detailing', durationMinutes: 240, basePrice: 95000 });

    const updated = await updateService(repo, { id: quick.id, basePrice: 9000 });
    expect(updated.basePrice).toBe('9000.00');

    const quickOnly = await listServices(repo, 'quick_wash');
    expect(quickOnly.map((s) => s.category)).toEqual(['quick_wash']);
  });
});

describe('catalog: bahías de trabajo', () => {
  it('crea bahías y bloquea/libera manualmente', async () => {
    const { repo, auditLog } = createFakeRepo();
    const bay = await createWorkBay(repo, { name: 'Baya D1', category: 'detailing' });
    expect(bay.blocked).toBe(false);

    const blocked = await setBayBlocked(repo, bay.id, true);
    expect(blocked.blocked).toBe(true);
    const unblocked = await setBayBlocked(repo, bay.id, false);
    expect(unblocked.blocked).toBe(false);
    expect(auditLog.some((entry) => entry.action === 'work_bay.block')).toBe(true);
    expect(auditLog.some((entry) => entry.action === 'work_bay.unblock')).toBe(true);
  });
});
