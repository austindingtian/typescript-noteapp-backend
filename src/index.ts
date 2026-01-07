import app from './app.js';
import { PORT } from './utils/config.js';
import { checkDBConnection } from './db/index.js';
import * as logger from './utils/logger.js';

try {
  await checkDBConnection();
  logger.info("Connected to database server successfully");

  app.listen(PORT, () => {
    logger.info(`Server running on port ${PORT}`);
  });
} catch {
  logger.error("Unable to connect to DB");
}