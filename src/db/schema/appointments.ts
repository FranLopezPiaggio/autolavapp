import {
  index,
  integer,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uuid,
} from 'drizzle-orm/pg-core';
import { clients } from './clients';
import { vehicles } from './vehicles';
import { services } from './services';
import { workBays } from './work-bays';

export const appointmentStatus = pgEnum('appointment_status', [
  'pendiente',
  'confirmado',
  'en_proceso',
  'listo_para_retirar',
  'entregado',
  'cancelado',
]);

export const appointments = pgTable(
  'appointments',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    clientId: uuid('client_id')
      .notNull()
      .references(() => clients.id),
    vehicleId: uuid('vehicle_id')
      .notNull()
      .references(() => vehicles.id),
    serviceId: uuid('service_id')
      .notNull()
      .references(() => services.id),
    workBayId: uuid('work_bay_id')
      .notNull()
      .references(() => workBays.id),
    status: appointmentStatus('status').notNull().default('pendiente'),
    startsAt: timestamp('starts_at', { withTimezone: true }).notNull(),
    endsAt: timestamp('ends_at', { withTimezone: true }).notNull(),
    notes: text('notes'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index('appointments_bay_start_idx').on(table.workBayId, table.startsAt),
    index('appointments_status_idx').on(table.status),
  ],
);
