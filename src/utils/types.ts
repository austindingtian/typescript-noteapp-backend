import z from "zod";
import { notesTable, usersTable } from "../db/schema.js";
import { createInsertSchema } from "drizzle-zod";

export type Note = typeof notesTable.$inferSelect;
export type NewNote = typeof notesTable.$inferInsert;
export const NewNoteSchema = createInsertSchema(notesTable);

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
