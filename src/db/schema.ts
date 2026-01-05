
import { varchar, serial, pgTable, text, boolean, time } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";

export const notesTable = pgTable("notes", {
  id: serial('id').primaryKey(),
  content: text().notNull(),
  important: boolean().default(false),
  date: time().defaultNow(),
  // userId: integer('user_id').references(() => usersTable.id),
});

export const usersTable = pgTable("users", {
  id: serial('id').primaryKey(),
  username: varchar({length: 255}).notNull().unique(),
  name: varchar({length: 255}).notNull(),
});

export type Note = typeof notesTable.$inferSelect;
export type NewNote = typeof notesTable.$inferInsert;
export const NewNoteSchema = createInsertSchema(notesTable);

export type User = typeof usersTable.$inferSelect;
export type NewUser = typeof usersTable.$inferInsert;