import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import * as schema from '../db/schema';

export interface FastifyRequestWithDb {
  db: NodePgDatabase<typeof schema>;
}

