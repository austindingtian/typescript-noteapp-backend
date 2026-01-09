import { drizzle } from 'drizzle-orm/node-postgres';
import * as logger from '../utils/logger.js';
import { DATABASE_URL } from '../utils/config.js';

logger.info("Connecting to", DATABASE_URL);
export const db = drizzle(DATABASE_URL!);

export const checkDBConnection = async () => {
  await db.execute('select 1');
};
