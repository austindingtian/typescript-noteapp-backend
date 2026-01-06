import express from 'express';
import cors from 'cors';
import { PORT, corsOptions } from './utils/config.js';
import * as logger from './utils/logger.js';
import { requestLogger, unknownEndpoint } from './utils/middleware.js';
import noteRouter from './routes/notesRouter.js';
import userRouter from './routes/usersRouter.js';
import { checkDBConnection } from './db/index.js';

const app = express();

app.use(cors(corsOptions as cors.CorsOptions));
app.use(express.static('dist'));
app.use(express.json());
app.use(requestLogger);
app.use('/api/notes', noteRouter);
app.use('/api/users', userRouter);
app.use(unknownEndpoint);

try {
  await checkDBConnection();
  logger.info("Connected to database server successfully");
  app.listen(PORT, () => {
    logger.info(`Server running on port ${PORT}`);
  });
} catch {
  logger.error("Unable to connect to DB");
}