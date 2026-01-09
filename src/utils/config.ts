import 'dotenv/config';

export const PORT = process.env.PORT || 3090;

export const DATABASE_URL = process.env.NODE_ENV === 'test'
  ? process.env.TEST_DATABASE_URL
  : process.env.DATABASE_URL;

export const SECRET = process.env.SECRET;

const allowedOrigins = ['http://localhost:5173'];
export const corsOptions = {
  origin: allowedOrigins
};