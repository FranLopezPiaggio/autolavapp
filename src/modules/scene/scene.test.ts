import { describe, expect, it } from 'vitest';
import { NotFoundError, ValidationError } from '../../core/errors';
import type { AuditEntry } from '../../core/audit';
import { clampZoom } from './schema';
import type { SceneRepo, SceneRepoHotspot } from './types';
import { getSceneHotspot, getPublicSceneData, updateSceneHotspot } from './index';

const ID = '00000000-0000-4000-8000-000000000001';
const SERVICE_ID = '00000000-0000-4000-8000-000000000002';
const BAY_ID = '00000000-0000-4000-8000-000000000003';

const row: SceneRepoHotspot = {
  id: ID,
  slug: 'box-3-pulido-correccion',
  title: 'Box 3 — Pulido & Corrección',
  subtitle: 'Corrección de pintura.',
  category: 'detailing',
  durationMin: 150,
  priceFrom: 65000,
  currency: 'ARS',
  rectX: 36,
  rectY: 10,
  rectWidth: 28,
  rectHeight: 82,
  rectRadius: 3,
  lightColor: '#EE1C25',
  photoLayer: null,
  zoomScale: 1.18,
  isVisible: true,
  sortOrder: 2,
  serviceId: SERVICE_ID,
  workBayId: BAY_ID,
  camera3dPos: null,
  serviceName: 'Corrección de Pintura 1 Paso',
  serviceActive: true,
  bayName: 'Baya D1',
  bayActive: true,
  bayBlocked: false,
};

function fakeRepo(rows: SceneRepoHotspot[] = [row]): { repo: SceneRepo; auditLog: AuditEntry[] } {
  const auditLog: AuditEntry[] = [];
  const repo: SceneRepo = {
    listHotspots: () => Promise.resolve(rows),
    getHotspot: (id) => Promise.resolve(rows.find((r) => r.id === id) ?? null),
    updateHotspot: (id, patch) => {
      const target = rows.find((r) => r.id === id);
      if (!target) throw new NotFoundError(`Hotspot ${id} no encontrado`);
      Object.assign(target, patch);
      if (patch.zoomScale !== undefined) target.zoomScale = Number(patch.zoomScale);
      return Promise.resolve(target);
    },
    audit: (entry) => {
      auditLog.push(entry);
      return Promise.resolve();
    },
  };
  return { repo, auditLog };
}

describe('scene: escena cenital data-driven', () => {
  it('clampZoom acota el zoom entre 1 y 1.8', () => {
    expect(clampZoom(0.2)).toBe(1);
    expect(clampZoom(1.18)).toBe(1.18);
    expect(clampZoom(9)).toBe(1.8);
    expect(clampZoom(Number.NaN)).toBe(1);
  });

  it('getPublicSceneData devuelve hotspots visibles con rect, luz y isActive', async () => {
    const { repo } = fakeRepo();
    const hotspots = await getPublicSceneData(repo);
    expect(hotspots).toHaveLength(1);
    expect(hotspots[0]!.title).toBe('Box 3 — Pulido & Corrección');
    expect(hotspots[0]!.rect).toEqual({ x: 36, y: 10, width: 28, height: 82, radius: 3 });
    expect(hotspots[0]!.lightColor).toBe('#EE1C25');
    expect(hotspots[0]!.isActive).toBe(true);
    expect(hotspots[0]!.priceFrom).toBe(65000);
    expect((await getSceneHotspot(repo, ID)).slug).toBe('box-3-pulido-correccion');
  });

  it('isActive=false cuando el servicio se pausó o la bahía está bloqueada', async () => {
    const { repo } = fakeRepo([{ ...row, serviceActive: false }]);
    expect((await getPublicSceneData(repo))[0]!.isActive).toBe(false);
    const { repo: blocked } = fakeRepo([{ ...row, bayBlocked: true }]);
    expect((await getPublicSceneData(blocked))[0]!.isActive).toBe(false);
  });

  it('oculta hotspots con isVisible=false', async () => {
    const { repo } = fakeRepo([{ ...row, isVisible: false }]);
    expect(await getPublicSceneData(repo)).toHaveLength(0);
  });

  it('updateSceneHotspot valida color/rect y registra audit', async () => {
    const { repo, auditLog } = fakeRepo();
    const updated = await updateSceneHotspot(repo, {
      id: ID,
      lightColor: '#F01010',
      rect: { x: 10, y: 20, width: 30, height: 40, radius: 4 },
      zoomScale: 1.4,
    });
    expect(updated.lightColor).toBe('#F01010');
    expect(updated.rect.x).toBe(10);
    expect(auditLog.some((e) => e.action === 'scene.hotspot.update')).toBe(true);
    await expect(updateSceneHotspot(repo, { id: ID, lightColor: 'rojo' })).rejects.toThrow(ValidationError);
  });

  it('rechaza coordenadas fuera de rango y hotspots inexistentes', async () => {
    const { repo } = fakeRepo([{ ...row, rectX: 140 }]);
    await expect(getPublicSceneData(repo)).rejects.toThrow(ValidationError);
    const { repo: empty } = fakeRepo([]);
    await expect(getSceneHotspot(empty, ID)).rejects.toThrow(NotFoundError);
  });
});

describe('scene: seed de 6 slots en orden de flujo', () => {
  it('SEED_HOTSPOTS define los 6 slots del recorrido en sort_order ascendente', async () => {
    const { SEED_HOTSPOTS } = await import('./seed-data');
    expect(SEED_HOTSPOTS.map((slot) => slot.slug)).toEqual([
      'ingreso-check-in',
      'lavado',
      'detailing',
      'chapa',
      'pintura',
      'checkout',
    ]);
    expect(SEED_HOTSPOTS.map((slot) => slot.category)).toEqual([
      'reception',
      'quick_wash',
      'detailing',
      'bodywork',
      'paint',
      'checkout',
    ]);
    expect(SEED_HOTSPOTS.map((slot) => slot.sortOrder)).toEqual([0, 1, 2, 3, 4, 5]);
    expect(SEED_HOTSPOTS.map((slot) => slot.photoLayer)).toEqual([null, 'slot1-on', 'slot3-on', 'slot4-on', 'slot5-on', 'slot2-on']);
    expect(SEED_HOTSPOTS.every((slot) => slot.rect.x >= 0 && slot.rect.x + slot.rect.width <= 100)).toBe(true);
  });
});
