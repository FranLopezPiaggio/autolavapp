import { describe, expect, it } from 'vitest';
import { NotFoundError, ValidationError } from '../../core/errors';
import { clampZoom } from './schemas';
import type { SceneRepo } from './types';
import type { SceneHotspotRow } from './types';
import { getSceneHotspot, listSceneHotspots } from './use-cases';

const HOTSPOT_ID = '00000000-0000-4000-8000-000000000001';
const SERVICE_ID = '00000000-0000-4000-8000-000000000002';
const BAY_ID = '00000000-0000-4000-8000-000000000003';

const row: SceneHotspotRow = {
  id: HOTSPOT_ID,
  label: 'Box de detailing',
  xPct: 79,
  yPct: 56,
  zoomScale: 1.5,
  serviceId: SERVICE_ID,
  workBayId: BAY_ID,
  serviceName: 'Detailing Completo',
  servicePrice: '95000.00',
  serviceDurationMin: 240,
  bayName: 'Baya D1',
  bayCategory: 'detailing',
};

function fakeRepo(rows: SceneHotspotRow[] = [row]): SceneRepo {
  return {
    listHotspots: () => Promise.resolve(rows),
    getHotspot: (id) => Promise.resolve(rows.find((r) => r.id === id) ?? null),
  };
}

describe('scene: hotspots 2D', () => {
  it('clampZoom acota el zoom entre 1 y 3', () => {
    expect(clampZoom(0.2)).toBe(1);
    expect(clampZoom(1.5)).toBe(1.5);
    expect(clampZoom(9)).toBe(3);
    expect(clampZoom(Number.NaN)).toBe(1);
  });

  it('valida y devuelve hotspots con datos del servicio y la bahía', async () => {
    const hotspots = await listSceneHotspots(fakeRepo());
    expect(hotspots).toHaveLength(1);
    expect(hotspots[0]!.serviceName).toBe('Detailing Completo');
    expect(hotspots[0]!.bayName).toBe('Baya D1');
    expect(hotspots[0]!.zoomScale).toBe(1.5);
    expect((await getSceneHotspot(fakeRepo(), HOTSPOT_ID)).label).toBe('Box de detailing');
  });

  it('rechaza coordenadas fuera de rango y hotspots inexistentes', async () => {
    await expect(listSceneHotspots(fakeRepo([{ ...row, xPct: 140 }]))).rejects.toThrow(ValidationError);
    await expect(getSceneHotspot(fakeRepo(), HOTSPOT_ID.replace(/1$/, '9'))).rejects.toThrow(NotFoundError);
  });
});
