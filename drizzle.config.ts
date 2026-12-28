import 'dotenv/config';
import { defineConfig } from 'drizzle-kit';

// Migraciones y push usan la URL directa (sin pooler) según las reglas de Neon.
export default defineConfig({
  schema: './src/db/schema/index.ts',
  out: './drizzle',
  dialect: 'postgresql',
  dbCredentials: {
    url: process.env.DATABASE_URL_UNPOOLED ?? process.env.DATABASE_URL!,
  },
});
