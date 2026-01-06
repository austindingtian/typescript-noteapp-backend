
import { integer, varchar, serial, pgTable, text, boolean, time } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import * as z from "zod";

// tables
export const notesTable = pgTable("notes", {
  id: serial('id').primaryKey(),
  content: text().notNull(),
  important: boolean().default(false),
  date: time().defaultNow(),
  // userId: integer('user_id').references(() => usersTable.id, {onDelete: "cascade"}),
});

export const usersTable = pgTable("users", {
  id: integer('id').primaryKey().generatedByDefaultAsIdentity(),
  username: varchar({ length: 255 }).notNull().unique(),
  name: varchar({ length: 255 }).notNull(),
  passwordHash: varchar('password', { length: 255 }).notNull(),
});

// types and zod validation objects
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