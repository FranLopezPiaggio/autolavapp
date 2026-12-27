import type { AuditEntry } from '../../core/audit';
import type { ServiceCategory } from '../catalog/types';
import type { AppointmentRow, AppointmentStatus, FreeSlot, ServiceRef, WorkBayRef } from './types';

export interface BookingRepo {
  getService(serviceId: string): Promise<ServiceRef | null>;
  listWorkBays(): Promise<WorkBayRef[]>;
  listActiveAppointments(workBayId: string, from: Date, to: Date): Promise<AppointmentRow[]>;
  listBayBlocks(workBayId: string, from: Date, to: Date): Promise<Array<{ startsAt: Date; endsAt: Date }>>;
  createAppointment(input: {
    clientId: string;
    vehicleId: string;
    serviceId: string;
    workBayId: string;
    startsAt: Date;
    endsAt: Date;
    notes?: string;
  }): Promise<AppointmentRow>;
  createSequentialAppointments(input: {
    clientId: string;
    vehicleId: string;
    workBayId: string;
    items: Array<{ serviceId: string; startsAt: Date; endsAt: Date }>;
  }): Promise<AppointmentRow[]>;
  getAppointment(id: string): Promise<AppointmentRow | null>;
  updateStatus(id: string, status: AppointmentStatus): Promise<AppointmentRow>;
  listFreeSlots(serviceId: string, day: Date): Promise<FreeSlot[]>;
  audit(entry: AuditEntry): Promise<void>;
}

export type { ServiceCategory };
