import { asc, desc, eq, gte, lte } from 'drizzle-orm';
import { db } from '../../core/db';
import type { Database } from '../../core/db';
import { appointments } from '../../db/schema/appointments';
import { clients } from '../../db/schema/clients';
import { vehicles } from '../../db/schema/vehicles';
import { services } from '../../db/schema/services';
import { workBays } from '../../db/schema/work-bays';
import { messageTemplates } from '../../db/schema/message-templates';
import { messages } from '../../db/schema/messages';
import { dayBounds } from '../booking/rules';
import { computeDailyKpis } from './use-cases';
import type { AdminDayData, AnalyticsRepo, ClientSummary } from './types';

export function createDrizzleAnalyticsRepo(drizzle: Database = db): AnalyticsRepo {
  return {
    async loadAdminDayData(day: Date): Promise<AdminDayData> {
      const { from, to } = dayBounds(day);
      const [agendaRows, bayRows, clientRows, vehicleRows, templateRows, messageRows] = await Promise.all([
        drizzle
          .select({ appointment: appointments, client: clients, vehicle: vehicles, service: services, bay: workBays })
          .from(appointments)
          .innerJoin(clients, eq(appointments.clientId, clients.id))
          .innerJoin(vehicles, eq(appointments.vehicleId, vehicles.id))
          .innerJoin(services, eq(appointments.serviceId, services.id))
          .innerJoin(workBays, eq(appointments.workBayId, workBays.id))
          .where(gte(appointments.startsAt, from))
          .orderBy(asc(appointments.startsAt)),
        drizzle.select().from(workBays).orderBy(asc(workBays.name)),
        drizzle.select().from(clients).orderBy(asc(clients.fullName)),
        drizzle.select().from(vehicles),
        drizzle.select().from(messageTemplates).orderBy(asc(messageTemplates.key)),
        drizzle.select().from(messages).where(gte(messages.createdAt, from)).orderBy(desc(messages.createdAt)).limit(50),
      ]);

      const agenda = agendaRows
        .filter(({ appointment }) => appointment.startsAt <= to)
        .map(({ appointment, client, vehicle, service, bay }) => ({
          id: appointment.id,
          status: appointment.status,
          startsAt: appointment.startsAt,
          endsAt: appointment.endsAt,
          clientId: client.id,
          clientName: client.fullName,
          phone: client.phone,
          plate: vehicle.plate,
          vehicleLabel: `${vehicle.brand ?? ''} ${vehicle.model ?? ''}`.trim(),
          serviceName: service.name,
          category: service.category,
          bayId: bay.id,
          bayName: bay.name,
        }));

      const byClient = new Map<string, ClientSummary>();
      for (const client of clientRows) {
        byClient.set(client.id, { id: client.id, fullName: client.fullName, phone: client.phone, vehicles: [] });
      }
      for (const vehicle of vehicleRows) {
        byClient.get(vehicle.clientId)?.vehicles.push({
          id: vehicle.id,
          plate: vehicle.plate,
          brand: vehicle.brand,
          model: vehicle.model,
        });
      }

      const data: AdminDayData = {
        day: day.toISOString().slice(0, 10),
        agenda,
        bays: bayRows.map((bay) => ({ id: bay.id, name: bay.name, category: bay.category, blocked: bay.blocked })),
        clients: Array.from(byClient.values()),
        templates: templateRows.map((template) => ({
          id: template.id,
          key: template.key,
          name: template.name,
          body: template.body,
          variables: template.variables,
        })),
        messages: messageRows.map((message) => ({
          id: message.id,
          recipient: message.recipient,
          channel: message.channel,
          body: message.body,
          status: message.status,
          createdAt: message.createdAt,
        })),
        kpis: computeDailyKpis(agenda),
      };
      return data;
    },
  };
}
