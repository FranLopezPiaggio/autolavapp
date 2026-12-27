import type { AuditEntry } from '../../core/audit';
import type { SceneCategory, SceneHotspot } from './schema';

export interface SceneRepoHotspot {
  id: string;
  slug: string;
  title: string;
  subtitle: string | null;
  category: SceneCategory;
  durationMin: number | null;
  priceFrom: number | null;
  currency: string;
  rectX: number;
  rectY: number;
  rectWidth: number;
  rectHeight: number;
  rectRadius: number;
  lightColor: string;
  photoLayer?: string | null;
  zoomScale: number;
  isVisible: boolean;
  sortOrder: number;
  serviceId: string | null;
  workBayId: string | null;
  camera3dPos?: { x: number; y: number; z: number } | null;
  serviceName: string | null;
  serviceActive: boolean;
  bayName: string | null;
  bayActive: boolean;
  bayBlocked: boolean;
}

export interface SceneRepo {
  listHotspots(): Promise<SceneRepoHotspot[]>;
  getHotspot(id: string): Promise<SceneRepoHotspot | null>;
  updateHotspot(id: string, patch: {
    title?: string | undefined;
    subtitle?: string | null | undefined;
    category?: SceneCategory | undefined;
    lightColor?: string | undefined;
    rectX?: number | undefined;
    rectY?: number | undefined;
    rectWidth?: number | undefined;
    rectHeight?: number | undefined;
    rectRadius?: number | undefined;
    zoomScale?: string | undefined;
    isVisible?: boolean | undefined;
    sortOrder?: number | undefined;
  }): Promise<SceneRepoHotspot>;
  audit(entry: AuditEntry): Promise<void>;
}

export type SceneHotspotRow = SceneHotspot;
