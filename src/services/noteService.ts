import { eq } from "drizzle-orm";
import { db } from "../db/index.js";
import { notesTable } from "../db/schema.js";
import { Note, InsertNote } from "../utils/types.js";

export async function createNote(data: InsertNote): Promise<Note[]> {
  const note = await db.insert(notesTable).values(data).returning();
  return note;
}

export async function getAllNotes(): Promise<Note[]> {
  return db.select().from(notesTable);
}

export async function getNoteById(id: Note['id']): Promise<Note | undefined> {
  const note = await db.select().from(notesTable).where(eq(notesTable.id, id));
  return note.find(n => n.id === id);
}

export async function updateNote(id: Note['id'], data: Partial<Omit<Note, 'id'>>): Promise<Note | undefined> {
  const updatedNote = await db.update(notesTable).set(data).where(eq(notesTable.id, id)).returning();
  return updatedNote.find(n => n.id === id);
}

export async function deleteNote(id: Note['id']) {
  await db.delete(notesTable).where(eq(notesTable.id, id));
}