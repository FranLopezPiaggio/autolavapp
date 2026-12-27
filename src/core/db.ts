import { Pool } from 'pg';
import { drizzle } from 'drizzle-orm/node-postgres';
import { config } from './config';
import * as schema from '../db/schema';

const pool = new Pool({ connectionString: config.DATABASE_URL, max: 10 });

export type Database = ReturnType<typeof createDb>;

export function createDb(poolInstance: Pool = pool) {
  return drizzle(poolInstance, { schema });
}

export const db = createDb();
