import { integer, varchar, serial, pgTable, text, boolean, time } from "drizzle-orm/pg-core";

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