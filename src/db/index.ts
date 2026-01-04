import { drizzle } from 'drizzle-orm/node-postgres';
import * as logger from '../utils/logger';

logger.info("Connecting to", process.env.DATABASE_URL);
export const db = drizzle(process.env.DATABASE_URL!);