import {
  index,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uuid,
} from 'drizzle-orm/pg-core';
import { clients } from './clients';
import { appointments } from './appointments';

export const messageChannel = pgEnum('message_channel', ['whatsapp', 'email', 'sms']);
export const messageStatus = pgEnum('message_status', ['pendiente', 'enviado', 'fallido']);

export const messages = pgTable(
  'messages',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    clientId: uuid('client_id').references(() => clients.id),
    appointmentId: uuid('appointment_id').references(() => appointments.id),
    channel: messageChannel('channel').notNull(),
    recipient: text('recipient').notNull(),
    body: text('body').notNull(),
    status: messageStatus('status').notNull().default('pendiente'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index('messages_client_idx').on(table.clientId)],
);
