import { index, integer, pgTable, text, timestamp, uniqueIndex, uuid } from 'drizzle-orm/pg-core';
import { clients } from './clients';

export const vehicles = pgTable(
  'vehicles',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    clientId: uuid('client_id')
      .notNull()
      .references(() => clients.id),
    plate: text('plate').notNull(),
    brand: text('brand'),
    model: text('model'),
    year: integer('year'),
    colorHex: text('color_hex'),
    bodyType: text('body_type'),
    model3dKey: text('model_3d_key'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex('vehicles_plate_unique').on(table.plate),
    index('vehicles_client_idx').on(table.clientId),
  ],
);
