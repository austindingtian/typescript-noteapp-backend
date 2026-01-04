import { serial, pgTable, text, boolean, time } from "drizzle-orm/pg-core";

export const notesTable = pgTable("notes", {
  id: serial('id').primaryKey(),
  content: text().notNull(),
  important: boolean().default(false),
  date: time().defaultNow(),
});

export type NewNote = typeof notesTable.$inferInsert;
export type Note = typeof notesTable.$inferSelect;