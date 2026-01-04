import express, { Request, Response } from 'express';
import { getAllNotes, getNoteById, createNote, updateNote, deleteNote } from '../services/noteService';
import { NewNote, Note } from '../db/schema';
import { newNoteParser, errorMiddleware } from '../utils/middleware';
// import * as logger from '../utils/logger';

const router = express.Router();

router.get('/', async (_req, res: Response<Note[]>) => {
  const notes = await getAllNotes();
  res.send(notes);
});

router.get('/:id', async (req, res) => {
  const note = await getNoteById(Number(req.params.id));
  
  if (note) {
    res.send(note);
  } else {
    res.sendStatus(404);
  }
});

router.post('/', newNoteParser, async (req: Request<unknown, unknown, NewNote>, res: Response<Note>) => {
  const addedNote = await createNote(req.body);
  
  res.json(...addedNote);
});

router.put('/:id', newNoteParser, async (req: Request<{id: string}, unknown, NewNote>, res) => {
  const updatedNote = req.body;
  const note = await updateNote(Number(req.params.id), updatedNote);
  
  if (note) {
    res.status(201).json(note);
  } else {
    res.sendStatus(404);
  }
});

router.delete('/:id', async (req, res) => {
  await deleteNote(Number(req.params.id));
  res.status(204).end();
});

router.use(errorMiddleware);

export default router;