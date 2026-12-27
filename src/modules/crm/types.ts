import type { AppointmentRow } from '../booking/types';
import type { AuditEntry } from '../../core/audit';
import type { BodyType } from './plate';

export interface ClientRow {
  id: string;
  fullName: string;
  phone: string;
  email: string | null;
}

export interface VehicleRow {
  id: string;
  clientId: string;
  plate: string;
  brand: string | null;
  model: string | null;
  year: number | null;
  colorHex: string | null;
  bodyType: BodyType | null;
  model3dKey: string | null;
}

export interface VehicleWithClient {
  vehicle: VehicleRow;
  client: ClientRow;
}

export interface AppointmentWithService extends AppointmentRow {
  serviceName: string;
}

export interface CrmRepo {
  findClientByPhone(phone: string): Promise<ClientRow | null>;
  createClient(input: { fullName: string; phone: string; email?: string | undefined }): Promise<ClientRow>;
  getClient(clientId: string): Promise<ClientRow | null>;
  findVehicleByPlate(plate: string): Promise<VehicleRow | null>;
  getVehicle(vehicleId: string): Promise<VehicleRow | null>;
  createVehicle(input: {
    clientId: string;
    plate: string;
    brand?: string | undefined;
    model?: string | undefined;
    year?: number | undefined;
    colorHex?: string | undefined;
    bodyType?: BodyType | undefined;
    model3dKey?: string | undefined;
  }): Promise<VehicleRow>;
  updateVehicle(id: string, patch: {
    clientId?: string | undefined;
    brand?: string | undefined;
    model?: string | undefined;
    year?: number | undefined;
    colorHex?: string | undefined;
    bodyType?: BodyType | undefined;
    model3dKey?: string | undefined;
  }): Promise<VehicleRow>;
  listVehiclesByClient(clientId: string): Promise<VehicleRow[]>;
  searchClients(query: string): Promise<ClientRow[]>;
  listAppointmentsByVehicle(vehicleId: string): Promise<AppointmentWithService[]>;
  audit(entry: AuditEntry): Promise<void>;
}
