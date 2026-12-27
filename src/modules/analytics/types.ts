import type { TemplateRow } from '../messaging/types';
import type { ServiceCategory } from '../catalog/types';
import type { AppointmentStatus } from '../booking/types';

export interface AgendaItem {
  id: string;
  status: AppointmentStatus;
  startsAt: Date;
  endsAt: Date;
  clientId: string;
  clientName: string;
  phone: string;
  plate: string;
  vehicleLabel: string;
  serviceName: string;
  category: ServiceCategory;
  bayId: string;
  bayName: string;
}

export interface BayStatus {
  id: string;
  name: string;
  category: ServiceCategory;
  blocked: boolean;
}

export interface ClientSummary {
  id: string;
  fullName: string;
  phone: string;
  vehicles: Array<{ id: string; plate: string; brand: string | null; model: string | null }>;
}

export interface MessageSummary {
  id: string;
  recipient: string;
  channel: string;
  body: string;
  status: string;
  createdAt: Date;
}

export interface DailyKpis {
  total: number;
  pendientes: number;
  confirmados: number;
  enProceso: number;
  listos: number;
  entregados: number;
  cancelados: number;
}

export interface AdminDayData {
  day: string;
  agenda: AgendaItem[];
  bays: BayStatus[];
  clients: ClientSummary[];
  templates: TemplateRow[];
  messages: MessageSummary[];
  kpis: DailyKpis;
}

export interface AnalyticsRepo {
  loadAdminDayData(day: Date): Promise<AdminDayData>;
}
