import {
  boolean,
  integer,
  numeric,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uuid,
} from 'drizzle-orm/pg-core';

export const serviceCategory = pgEnum('service_category', ['quick_wash', 'detailing']);

export const services = pgTable('services', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: text('name').notNull().unique(),
  slug: text('slug').unique(),
  description: text('description'),
  category: serviceCategory('category').notNull(),
  durationMinutes: integer('duration_minutes').notNull(),
  basePrice: numeric('base_price', { precision: 10, scale: 2 }).notNull(),
  active: boolean('active').notNull().default(true),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});
