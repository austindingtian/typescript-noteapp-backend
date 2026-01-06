import { Request, Response, NextFunction } from "express";
import { NewNoteSchema, NewUserSchema } from "../db/schema.js";
import * as z from "zod";
import * as logger from "./logger.js";
import { DrizzleQueryError } from "drizzle-orm";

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

export const NewUserParser = (req: Request, _res: Response, next: NextFunction) => {
  try {
    NewUserSchema.parse(req.body);
    next();
  } catch (error: unknown) {
    next(error);
  }
};

export const errorMiddleware = (error: unknown, _req: Request, res: Response, next: NextFunction) => {
  if (error instanceof z.ZodError) {
    logger.error(error.message);
    res.status(400).send({ error: error.issues });
  } else if (error instanceof DrizzleQueryError) {
    logger.error(error.message);
    res.status(400).send({ error: "Malformatted id" });
  } else {
    next(error);
  }
};