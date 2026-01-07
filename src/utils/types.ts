import z from "zod";
import { notesTable, usersTable } from "../db/schema.js";
import { createInsertSchema } from "drizzle-zod";

export type Note = typeof notesTable.$inferSelect;
export type NewNote = typeof notesTable.$inferInsert;
export const NewNoteSchema = createInsertSchema(notesTable);

export type VerifiedUser = typeof usersTable.$inferSelect;
export type User = Omit<VerifiedUser, 'passwordHash'>; // user with password hidden
export const NewUserSchema = z.object({
  username: z.string(),
  name: z.string(),
  password: z.string().min(12),
});
export type NewUser = z.infer<typeof NewUserSchema>;

export const APIError = z.object({
  error: z.string(),
});