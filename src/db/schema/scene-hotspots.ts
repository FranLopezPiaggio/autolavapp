import {
  boolean,
  integer,
  jsonb,
  numeric,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uuid,
} from 'drizzle-orm/pg-core';
import { services } from './services';
import { workBays } from './work-bays';

export const sceneCategory = pgEnum('scene_category', [
  'quick_wash',
  'detailing',
  'reception',
  'inspection',
  'bodywork',
  'paint',
  'checkout',
]);

export const sceneHotspots = pgTable('scene_hotspots', {
  id: uuid('id').primaryKey().defaultRandom(),
  slug: text('slug').unique(),
  serviceId: uuid('service_id').references(() => services.id),
  workBayId: uuid('work_bay_id').references(() => workBays.id),
  title: text('title'),
  subtitle: text('subtitle'),
  category: sceneCategory('category').default('quick_wash'),
  lightColor: text('light_color').notNull().default('#EE1C25'),
  photoLayer: text('photo_layer'),
  rectX: integer('rect_x').notNull().default(0),
  rectY: integer('rect_y').notNull().default(0),
  rectWidth: integer('rect_width').notNull().default(30),
  rectHeight: integer('rect_height').notNull().default(60),
  rectRadius: integer('rect_radius').notNull().default(3),
  durationMin: integer('duration_min'),
  priceFrom: numeric('price_from', { precision: 10, scale: 2 }),
  currency: text('currency').notNull().default('ARS'),
  zoomScale: numeric('zoom_scale', { precision: 3, scale: 2 }).notNull().default('1.12'),
  isVisible: boolean('is_visible').notNull().default(true),
  sortOrder: integer('sort_order').notNull().default(0),
  camera3dJson: jsonb('camera_3d_json'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  // columnas legacy del seed anterior (conservadas para migración no destructiva)
  label: text('label'),
  xPct: integer('x_pct'),
  yPct: integer('y_pct'),
});
