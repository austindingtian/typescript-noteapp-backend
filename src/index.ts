import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import noteRouter from './routes/notesRouter';
import * as logger from './utils/logger';

const app = express();

// list of allowed origins
const allowedOrigins = ['http://localhost:5173'];
const options: cors.CorsOptions = {
  origin: allowedOrigins
};

const requestLogger = (req: Request, _res: Response, next: NextFunction) => {
  logger.info('Method:', req.method);
  logger.info('Path:  ', req.path);
  logger.info('Body:  ', req.body);
  logger.info('---');
  next();
};

app.use(cors(options));
app.use(express.static('dist'));
app.use(express.json());
app.use(requestLogger);
app.use('/api/notes', noteRouter);

const unknownEndpoint = (_req: Request, res: Response) => {
  res.status(404).send({ error: 'unknown endpoint' });
};
app.use(unknownEndpoint);

const PORT = process.env.PORT || 3090;

app.listen(PORT, () => {
  logger.info(`Server running on port ${PORT}`);
});