import { serial, pgTable, text, boolean, time } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";

export const notesTable = pgTable("notes", {
  id: serial('id').primaryKey(),
  content: text().notNull(),
  important: boolean().default(false),
  date: time().defaultNow(),
});

export type Note = typeof notesTable.$inferSelect;
export type NewNote = typeof notesTable.$inferInsert;
export const NewNoteSchema = createInsertSchema(notesTable);