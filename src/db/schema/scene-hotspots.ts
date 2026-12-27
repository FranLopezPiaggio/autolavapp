import {
  integer,
  jsonb,
  numeric,
  pgTable,
  text,
  timestamp,
  uuid,
} from 'drizzle-orm/pg-core';
import { services } from './services';
import { workBays } from './work-bays';

export const sceneHotspots = pgTable('scene_hotspots', {
  id: uuid('id').primaryKey().defaultRandom(),
  serviceId: uuid('service_id').references(() => services.id),
  workBayId: uuid('work_bay_id').references(() => workBays.id),
  label: text('label').notNull(),
  xPct: integer('x_pct').notNull(),
  yPct: integer('y_pct').notNull(),
  zoomScale: numeric('zoom_scale', { precision: 3, scale: 2 }).notNull().default('1.40'),
  camera3dJson: jsonb('camera_3d_json'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});
