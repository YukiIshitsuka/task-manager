import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from './schema.js';
const connectionString = process.env.DATABASE_URL || "postgres://user:password@localhost:5432/taskmanager";
const client = postgres(connectionString);
export const db = drizzle(client, { schema });
//# sourceMappingURL=index.js.map