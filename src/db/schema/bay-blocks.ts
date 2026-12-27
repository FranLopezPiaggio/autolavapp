import { pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core';
import { workBays } from './work-bays';

export const bayBlocks = pgTable('bay_blocks', {
  id: uuid('id').primaryKey().defaultRandom(),
  workBayId: uuid('work_bay_id')
    .notNull()
    .references(() => workBays.id),
  startsAt: timestamp('starts_at', { withTimezone: true }).notNull(),
  endsAt: timestamp('ends_at', { withTimezone: true }).notNull(),
  reason: text('reason'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});
