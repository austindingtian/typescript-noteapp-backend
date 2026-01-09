import z from "zod";
import { notesTable, usersTable } from "../db/schema.js";
import { createInsertSchema } from "drizzle-zod";

export type Note = typeof notesTable.$inferSelect;
export type InsertNote = typeof notesTable.$inferInsert;
export const InsertNoteSchema = createInsertSchema(notesTable);

export const NewNoteSchema = InsertNoteSchema.omit({userId: true});
export type NewNote = Omit<InsertNote, 'userId'>;

export type VerifiedUser = typeof usersTable.$inferSelect;
export type User = Omit<VerifiedUser, 'passwordHash'>; // user with password hidden
export const UserCredentialSchema = z.object({
  username: z.string(),
  name: z.string().optional(),
  password: z.string().min(12),
});
export type UserCredentials = z.infer<typeof UserCredentialSchema>;
export interface UserWithNotes extends User {
  notes: Note[];
}

export const APIErrorSchema = z.object({
  error: z.string(),
});

export type APIError = z.infer<typeof APIErrorSchema>;
