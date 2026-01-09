import { it, describe, expect, beforeEach, afterAll, assert } from 'vitest';
import supertest from 'supertest';
import app from '../app.js';
import { db } from '../db/index.js';
import { notesTable, usersTable } from '../db/schema.js';
import { APIErrorSchema, Note, User } from '../utils/types.js';
import bcrypt from "bcrypt";

const api = supertest(app);

const initialNotes = [
  {
    "content": "Freljord seems to be a great splash into most comps",
    "important": true
  },
  {
    "content": "Augments allow a variety of playstyles, from giving you lots of direction to giving you the econ to play as flexible as possible",
    "important": true
  }
];
const initialUsers = [
  {
    username: "catonthemoon",
    name: "Fern Yang",
  }
];
let notesAtStart: Note[];
let usersAtStart: User[];

beforeEach(async () => {
  await db.delete(usersTable);
  await db.delete(notesTable);
  for (const user of initialUsers) {
    const passwordHash = await bcrypt.hash("sekret", 10);
    await db.insert(usersTable).values({...user, passwordHash});
  }
  usersAtStart = await db.select().from(usersTable);

  for (const note of initialNotes) {
    await db.insert(notesTable).values({...note, userId: usersAtStart[0].id});
  }
  notesAtStart = await db.select().from(notesTable);
});

describe('/api/notes routes', () => {
  describe('GET /api/notes', () => {
    it('should return notes as json', async() => {
      await api
        .get('/api/notes')
        .expect(200)
        .expect('Content-Type', /json/);
    });

    it('should return all notes', async () => {
      const response = await api.get('/api/notes');
      const returned_notes = response.body as Note[];
      expect(returned_notes.length).toEqual(2);
    });

    describe('GET /api/notes/:id', () => {
      it('succeeds with valid id', async () => {
        const existingNote = notesAtStart[0];

        const resultNote = await api
          .get(`/api/notes/${existingNote.id}`)
          .expect(200)
          .expect('Content-Type', /json/);

        expect(resultNote.body).toEqual(existingNote);
      });

      it('fails with status code 404 if note does not exist', async () => {
        await api
          .get('/api/notes/10')
          .expect(404);
        });

      it('fails with status code 400 if invalid id', async () => {
        const invalidId = '5ad32bc876';
        await api
          .get(`/api/notes/${invalidId}`)
          .expect(400);
      });
    });

  });

  describe('POST /api/notes', () => {
    it('should not add invalid note', async () => {
      const dataToBeInserted = {
        userId: usersAtStart[0].id,
        content: 5 // wrong type assigned to field 'content' should cause a parsing error
      };

      const response = await api
        .post('/api/notes')
        .send(dataToBeInserted)
        .expect(400);
      
      expect(response.body).toHaveProperty("error");
    });

    it('should properly add a valid note', async () => {
      const dataToBeInserted = {
        userId: usersAtStart[0].id,
        content: "test data",
        important: true,
      };

      const response = await api
        .post('/api/notes')
        .send(dataToBeInserted)
        .expect(201)
        .expect('Content-Type', /json/);
      // expect(response.body).toBeDefined();
      expect(response.body).toMatchObject(dataToBeInserted);
    });
  });

  describe('DELETE /api/notes/:id', () => {
    it('succeeds with status code 204 if id is valid', async () => {
      const noteToDelete = notesAtStart[0];

      await api.delete(`/api/notes/${noteToDelete.id}`).expect(204);

      const notesAtEnd: Note[] = await db.select().from(notesTable);

      const ids = notesAtEnd.map(n => n.id);
      expect(!ids.includes(noteToDelete.id));

      expect(notesAtEnd.length).toStrictEqual(notesAtStart.length - 1);
    });
  });

  describe('PUT /api/notes/:id', () => {
    it('fails with status code 404 if note does not exist', async () => {
      const invalidNoteId = initialNotes.length + 500;
      const updateData = {
        userId: usersAtStart[0].id,
        content: "test",
      };

      await api
        .put(`/api/notes/${invalidNoteId}`)
        .send(updateData)
        .expect(404);
    });

    it('fails with status code 400 if data invalid', async () => {
      const noteToUpdate = notesAtStart[0];

      const updatedFields = {
        content: noteToUpdate.content,
        important: 'yes' // not a boolean
      };

      await api
        .put(`/api/notes/${noteToUpdate.id}`)
        .send(updatedFields)
        .expect(400);
    });

    it('suceeds with status code 201 if note exists', async () => {
      const noteToUpdate = notesAtStart[0];

      const updatedFields = {
        userId: usersAtStart[0].id,
        content: noteToUpdate.content,
        important: !noteToUpdate.important
      };

      await api
        .put(`/api/notes/${noteToUpdate.id}`)
        .send(updatedFields)
        .expect(201);
    });
  });
});

describe('/api/users routes', () => {
  describe('POST /api/users', () => {
    it('succeeds with a fresh username', async () => {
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
      const error = APIErrorSchema.parse(result.body);
      assert(error.error.includes('expected `username` to be unique'));
      expect(usersAtEnd.length).toBe(usersAtStart.length);
    });
  });
});

afterAll(async () => {
  await db.$client.end();
});