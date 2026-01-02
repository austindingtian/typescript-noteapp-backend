import { z } from 'zod';
import { NewNoteSchema } from './utils';

export interface Note {
  id: number;
  content: string;
  important: boolean;
}

// infer type from schema
export type NewNote = z.infer<typeof NewNoteSchema>;