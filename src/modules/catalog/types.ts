import type { AuditEntry } from '../../core/audit';

export type ServiceCategory = 'quick_wash' | 'detailing';

export interface ServiceRow {
  id: string;
  name: string;
  slug: string | null;
  description: string | null;
  category: ServiceCategory;
  durationMinutes: number;
  basePrice: string;
  active: boolean;
}

export interface WorkBayRow {
  id: string;
  name: string;
  category: ServiceCategory;
  isActive: boolean;
  sortOrder: number;
  blocked: boolean;
}

export interface BayBlockRow {
  id: string;
  workBayId: string;
  startsAt: Date;
  endsAt: Date;
  reason: string | null;
}

export interface CatalogRepo {
  createService(input: { name: string; slug?: string | undefined; description?: string | undefined; category: ServiceCategory; durationMinutes: number; basePrice: string }): Promise<ServiceRow>;
  updateService(id: string, patch: {
    name?: string | undefined;
    slug?: string | undefined;
    description?: string | undefined;
    category?: ServiceCategory | undefined;
    durationMinutes?: number | undefined;
    basePrice?: string | undefined;
    active?: boolean | undefined;
  }): Promise<ServiceRow>;
  listServices(category?: ServiceCategory): Promise<ServiceRow[]>;
  createWorkBay(input: { name: string; category: ServiceCategory; sortOrder?: number | undefined }): Promise<WorkBayRow>;
  listWorkBays(): Promise<WorkBayRow[]>;
  setBayBlocked(id: string, blocked: boolean): Promise<WorkBayRow>;
  setBayActive(id: string, isActive: boolean): Promise<WorkBayRow>;
  listBayBlocks(workBayId: string, from: Date, to: Date): Promise<BayBlockRow[]>;
  createBayBlock(input: { workBayId: string; startsAt: Date; endsAt: Date; reason?: string | undefined }): Promise<BayBlockRow>;
  deleteBayBlock(id: string): Promise<void>;
  audit(entry: AuditEntry): Promise<void>;
}
