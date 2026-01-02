import express, { Request, Response, NextFunction } from 'express';
import noteService from '../services/noteService';
import { NewNote, Note } from '../types';
import { NewNoteSchema } from '../utils';
import * as z from "zod";

const router = express.Router();

const newNoteParser = (req: Request, _res: Response, next: NextFunction) => {
  try {    
    req.body = NewNoteSchema.parse(req.body);    
    next();
  } catch (error: unknown) {
    next(error);
  }
};

const errorMiddleware = (error: unknown, _req: Request, res: Response, next: NextFunction) => {
  if (error instanceof z.ZodError) {
    res.status(400).send({ error: error.issues });
  } else {
    next(error);
  }
};

router.get('/', (_req, res: Response<Note[]>) => {
  res.send(noteService.getNotes());
});

router.get('/:id', (req, res) => {
  const note = noteService.findById(Number(req.params.id));
  
  if (note) {
    res.send(note);
  } else {
    res.sendStatus(404);
  }
});

router.post('/', newNoteParser, (req: Request<unknown, unknown, NewNote>, res: Response<Note>) => {
  const addedNote = noteService.addNote(req.body);
  
  res.json(addedNote);
});

router.put('/:id', newNoteParser, (req: Request<{id: string}, unknown, NewNote>, res) => {
  const updatedNote = req.body;
  const note = noteService.findById(Number(req.params.id));


  if (!note) {
    res.sendStatus(404);
  }
  else {
    res.json(noteService.updateNote(Number(req.params.id), updatedNote));
  }
});
router.use(errorMiddleware);

export default router;