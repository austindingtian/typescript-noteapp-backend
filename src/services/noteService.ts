import noteData from '../../data/notedb';
import { Note, NewNote } from '../types';

const notes: Note[] = noteData;

const getNotes = (): Note[] => {
  return notes;
};

const addNote = (note: NewNote): Note => {
  //console.log(`The note service is seeing this as the note: ${JSON.stringify(note)}`);
  
  const newNote = {
    id: Math.max(...notes.map(n => n.id)) + 1,
    ...note
  };

  notes.push(newNote);
  //console.log(notes);
  
  return newNote;
};

const findById = (id: number): Note | undefined => {
  const note = notes.find(n => n.id === id);  
  return note;
};

const updateNote = (id: number, updatedNote: NewNote)=> {
  const foundIndex = notes.findIndex(note => note.id == id);
  notes[foundIndex] = {id: id, ...updatedNote};
  return notes[foundIndex];
};

export default {
  getNotes,
  addNote,
  findById,
  updateNote
};