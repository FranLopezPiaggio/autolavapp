import type { HotspotData } from './schemas';

export interface SceneHotspotRow extends HotspotData {
  id: string;
  serviceName: string | null;
  servicePrice: string | null;
  serviceDurationMin: number | null;
  bayName: string | null;
  bayCategory: 'quick_wash' | 'detailing' | null;
}

export interface SceneRepo {
  listHotspots(): Promise<SceneHotspotRow[]>;
  getHotspot(id: string): Promise<SceneHotspotRow | null>;
}
