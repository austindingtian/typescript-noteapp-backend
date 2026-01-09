import { Request, Response, NextFunction } from "express";
import * as z from "zod";
import * as logger from "./logger.js";
import { DrizzleQueryError } from "drizzle-orm";
import { NewNoteSchema, UserCredentialSchema } from "./types.js";

export const requestLogger = (req: Request, _res: Response, next: NextFunction) => {
  logger.info('Method:', req.method);
  logger.info('Path:  ', req.path);
  logger.info('Body:  ', req.body);
  logger.info('---');
  next();
};

export const unknownEndpoint = (_req: Request, res: Response) => {
  res.status(404).send({ error: 'unknown endpoint' });
};

export const newNoteParser = (req: Request, _res: Response, next: NextFunction) => {
  try {    
    req.body = NewNoteSchema.parse(req.body);    
    next();
  } catch (error: unknown) {
    next(error);
  }
};

export const UserCredentialsParser = (req: Request, _res: Response, next: NextFunction) => {
  try {
    req.body = UserCredentialSchema.parse(req.body);
    next();
  } catch (error: unknown) {
    next(error);
  }
};

export const errorMiddleware = (error: unknown, _req: Request, res: Response, next: NextFunction) => {
  if (error instanceof z.ZodError) {
    logger.error(error.message);
    res.status(400).send({ error: error.issues });
  } else if (error instanceof DrizzleQueryError && error.cause !== undefined) {
    logger.error([error.message, error.cause.message]);
    res.status(400).json({error: resolveDrizzleQueryError(error)});
  } else {
    next(error);
  }
};

const resolveDrizzleQueryError = (error: DrizzleQueryError) => {
  if (error.cause?.message.includes('violates unique constraint "users_username_unique"')) {
    return 'expected `username` to be unique';
  } else if (error.cause?.message.includes('invalid input syntax')) {
    return 'malformatted id';
  }

  return 'unknown error';
};