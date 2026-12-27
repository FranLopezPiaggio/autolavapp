import type { AppointmentRow } from '../booking/types';
import type { AuditEntry } from '../../core/audit';

export interface ClientRow {
  id: string;
  fullName: string;
  phone: string;
}

export interface VehicleRow {
  id: string;
  clientId: string;
  plate: string;
  brand: string | null;
  model: string | null;
}

export interface AppointmentWithService extends AppointmentRow {
  serviceName: string;
}

export interface CrmRepo {
  findClientByPhone(phone: string): Promise<ClientRow | null>;
  createClient(input: { fullName: string; phone: string }): Promise<ClientRow>;
  findVehicleByPlate(plate: string): Promise<VehicleRow | null>;
  createVehicle(input: { clientId: string; plate: string; brand?: string; model?: string }): Promise<VehicleRow>;
  updateVehicle(id: string, patch: { clientId?: string; brand?: string; model?: string }): Promise<VehicleRow>;
  listAppointmentsByVehicle(vehicleId: string): Promise<AppointmentWithService[]>;
  audit(entry: AuditEntry): Promise<void>;
}
