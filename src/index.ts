import express from 'express';
import cors from 'cors';
import noteRouter from './routes/notesRouter';
import * as logger from './utils/logger';
import { requestLogger, unknownEndpoint } from './utils/middleware';
const app = express();

// list of allowed origins
const allowedOrigins = ['http://localhost:5173'];
const options: cors.CorsOptions = {
  origin: allowedOrigins
};

app.use(cors(options));
app.use(express.static('dist'));
app.use(express.json());
app.use(requestLogger);
app.use('/api/notes', noteRouter);
app.use(unknownEndpoint);

const PORT = process.env.PORT || 3090;

app.listen(PORT, () => {
  logger.info(`Server running on port ${PORT}`);
});