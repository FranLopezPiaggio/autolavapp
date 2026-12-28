import { Pool as NodePool } from 'pg';
import { drizzle as drizzleNode } from 'drizzle-orm/node-postgres';
import { Pool as NeonPool } from '@neondatabase/serverless';
import { drizzle as drizzleNeon } from 'drizzle-orm/neon-serverless';
import { config } from './config';
import * as schema from '../db/schema';

// Neon: driver serverless (WebSocket, soporta transacciones con Pool).
// Local/Docker: driver node-postgres clásico.
function createDb() {
  if (/neon\.tech/.test(config.DATABASE_URL)) {
    const pool = new NeonPool({ connectionString: config.DATABASE_URL });
    return drizzleNeon(pool, { schema });
  }
  const pool = new NodePool({ connectionString: config.DATABASE_URL, max: 10 });
  return drizzleNode(pool, { schema });
}

export type Database = ReturnType<typeof createDb>;

export const db = createDb();
