import type { AuditEntry } from '../../core/audit';

export type ServiceCategory = 'quick_wash' | 'detailing';

export interface ServiceRow {
  id: string;
  name: string;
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
  blocked: boolean;
}

export interface CatalogRepo {
  createService(input: { name: string; description?: string | undefined; category: ServiceCategory; durationMinutes: number; basePrice: string }): Promise<ServiceRow>;
  updateService(id: string, patch: {
    name?: string | undefined;
    description?: string | undefined;
    category?: ServiceCategory | undefined;
    durationMinutes?: number | undefined;
    basePrice?: string | undefined;
    active?: boolean | undefined;
  }): Promise<ServiceRow>;
  listServices(category?: ServiceCategory): Promise<ServiceRow[]>;
  createWorkBay(input: { name: string; category: ServiceCategory }): Promise<WorkBayRow>;
  listWorkBays(): Promise<WorkBayRow[]>;
  setBayBlocked(id: string, blocked: boolean): Promise<WorkBayRow>;
  audit(entry: AuditEntry): Promise<void>;
}
