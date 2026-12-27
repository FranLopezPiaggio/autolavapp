import type { ServiceCategory } from '../catalog/types';

export type AppointmentStatus =
  | 'pendiente'
  | 'confirmado'
  | 'en_proceso'
  | 'listo_para_retirar'
  | 'entregado'
  | 'cancelado';

export interface AppointmentRow {
  id: string;
  clientId: string;
  vehicleId: string;
  serviceId: string;
  workBayId: string;
  status: AppointmentStatus;
  startsAt: Date;
  endsAt: Date;
  notes: string | null;
}

export interface ServiceRef {
  id: string;
  name: string;
  category: ServiceCategory;
  durationMinutes: number;
  active: boolean;
}

export interface WorkBayRef {
  id: string;
  name: string;
  category: ServiceCategory;
  isActive: boolean;
  blocked: boolean;
}

export interface FreeSlot {
  startsAt: Date;
  endsAt: Date;
  workBayId: string;
}
