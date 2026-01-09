import express from 'express';
import cors from 'cors';
import { corsOptions } from './utils/config.js';
import { requestLogger, unknownEndpoint } from './utils/middleware.js';
import noteRouter from './routes/notesRouter.js';
import userRouter from './routes/usersRouter.js';
import loginRouter from './routes/loginRouter.js';

const app = express();

app.use(cors(corsOptions as cors.CorsOptions));
app.use(express.static('dist'));
app.use(express.json());
app.use(requestLogger);
app.use('/api/notes', noteRouter);
app.use('/api/users', userRouter);
app.use('/api/login', loginRouter);
app.use(unknownEndpoint);

export default app;