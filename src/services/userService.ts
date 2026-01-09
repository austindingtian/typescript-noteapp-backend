import { eq } from "drizzle-orm";
import { db } from "../db/index.js";
import { notesTable, usersTable } from "../db/schema.js";
import { User, UserCredentials, UserWithNotes, VerifiedUser } from "../utils/types.js";
import bcrypt from "bcrypt";

// const { passwordHash, ...rest } = getTableColumns(usersTable);

const userWithoutPassword = {id: usersTable.id, username: usersTable.username, name: usersTable.name};
// db queries
export async function registerUser(data: UserCredentials): Promise<User[]> {
  const { password, ...rest } = data;
  const saltRounds = 10;
  const hash = await bcrypt.hash(password, saltRounds);

  const user = await db.insert(usersTable).values({...rest, "passwordHash": hash }).returning(userWithoutPassword);
  return user;
}

export async function getAllUsers(): Promise<User[]> {
  return await db.select(userWithoutPassword).from(usersTable);
}

export async function getAllUsersWithNotes(): Promise<User[]> {
  const rows = await db.select({
    user: userWithoutPassword,
    note: notesTable,
  }).from(usersTable).leftJoin(notesTable, eq(usersTable.id, notesTable.userId));

  const result = rows.reduce<Map<number, UserWithNotes>>((acc, row) => {
    const user = row.user;
    const note = row.note;

    if (typeof acc.get(user.id) === "undefined") {
      acc.set(user.id, {...user, notes: []});
    } else {
      if (note) acc.get(user.id)?.notes.push(note);
    }
    return acc;
  }, new Map());

  return Array.from(result.values());
}

export async function getUserById(id: User['id']): Promise<User | undefined> {
  const user = await db.select(userWithoutPassword).from(usersTable).where(eq(usersTable.id, id));
  return user.find(u => u.id === id);
}

export async function getUserByUsername(username: User['username']): Promise<VerifiedUser| undefined> {
  const user = await db.select().from(usersTable).where(eq(usersTable.username, username));
  return user.find(u => u.username === username);
}

export async function deleteUser(id: User['id']) {
  await db.delete(usersTable).where(eq(usersTable.id, id));
}