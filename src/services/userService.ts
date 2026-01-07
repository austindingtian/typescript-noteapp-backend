import { eq } from "drizzle-orm";
import { db } from "../db/index.js";
import { usersTable } from "../db/schema.js";
import { User, NewUser } from "../utils/types.js";
import bcrypt from "bcrypt";

// const { passwordHash, ...rest } = getTableColumns(usersTable);

const userWithoutPassword = {id: usersTable.id, username: usersTable.username, name: usersTable.name};
// db queries
export async function registerUser(data: NewUser): Promise<User[]> {
  const { password, ...rest } = data;
  const saltRounds = 10;
  const hash = await bcrypt.hash(password, saltRounds);

  const user = await db.insert(usersTable).values({...rest, "passwordHash": hash }).returning(userWithoutPassword);
  return user;
}

export async function getAllUsers(): Promise<User[]> {
  const users = await db.select(userWithoutPassword).from(usersTable);

  return users;
}

export async function getUserById(id: User['id']): Promise<User | undefined> {
  const user = await db.select(userWithoutPassword).from(usersTable).where(eq(usersTable.id, id));
  return user.find(u => u.id === id);
}
export async function deleteUser(id: User['id']) {
  await db.delete(usersTable).where(eq(usersTable.id, id));
}