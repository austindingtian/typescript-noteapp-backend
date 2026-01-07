import { describe, it, assert, expect, beforeEach, afterAll } from "vitest";
import supertest from 'supertest';
import app from '../app.js';
import bcrypt from "bcrypt";
import { db } from "../db/index.js";
import { usersTable } from "../db/schema.js";
import { VerifiedUser, APIError } from "../utils/types.js";

const api = supertest(app);

const initialUsers = [
    {
      username: "bjern",
      name: "Fern",
    },
];

let initialUsersDB: VerifiedUser[];

beforeEach(async () => {
  await db.delete(usersTable);
  for (const user of initialUsers) {
    const passwordHash = await bcrypt.hash('sekret', 10);
    await db.insert(usersTable).values({...user, passwordHash});
  }
  initialUsersDB = await db.select().from(usersTable);
});

describe('POST /api/users', () => {
  it('succeeds with a fresh username', async () => {
    const usersAtStart = initialUsersDB;

    const newUser = {
      username: 'kronos',
      name: 'Titan Doggo',
      password: 'lambyismybestfriend',
    };

    await api
      .post('/api/users')
      .send(newUser)
      .expect(201)
      .expect('Content-Type', /json/);

    const usersAtEnd = await db.select().from(usersTable);

    expect(usersAtEnd.length).toBe(usersAtStart.length + 1);

    const usernames = usersAtEnd.map(u => u.username);
    assert(usernames.includes(newUser.username));
  });

  it('fails with proper status code and message if username already taken', async () => {
    const usersAtStart = initialUsersDB;

    const newUser = {
      username: usersAtStart[0].username,
      name: 'Titan Doggo',
      password: 'lambyismybestfriend',
    };

    const result = await api
      .post('/api/users')
      .send(newUser)
      .expect(400)
      .expect('Content-Type', /json/);
    
    const usersAtEnd = await db.select().from(usersTable);
    const error = APIError.parse(result.body);
    assert(error.error.includes('expected `username` to be unique'));
    expect(usersAtEnd.length).toBe(usersAtStart.length);
  });
});

afterAll(async () => {
  await db.$client.end();
});
