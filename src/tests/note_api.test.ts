import { it, describe, expect, beforeEach, afterAll } from 'vitest';
import supertest from 'supertest';
import app from '../app.js';
import { Note, NewNote, notesTable } from '../db/schema.js';
import { db } from '../db/index.js';

const api = supertest(app);

const initialData: NewNote[] = [
  {
    "content": "Freljord seems to be a great splash into most comps",
    "important": true
  },
  {
    "content": "Augments allow a variety of playstyles, from giving you lots of direction to giving you the econ to play as flexible as possible",
    "important": true
  }
];

beforeEach(async () => {
  await db.delete(notesTable);
  for (const note of initialData) {
    await db.insert(notesTable).values(note);
  }
});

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
      const notesAtStart = await db.select().from(notesTable);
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
      "content": 5 // wrong type assigned to field 'content' should cause a parsing error
    };

    const response = await api
      .post('/api/notes')
      .send(dataToBeInserted)
      .expect(400);
    
    const expectedError = {
      "error": [
        {
          "code": "invalid_type"
        }
      ]
    };

    expect(response.body).toMatchObject(expectedError);
  });

  it('should properly add a valid note', async () => {
    const dataToBeInserted = {
      "content": "test data",
      "important": true,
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
      const notesAtStart = await db.select().from(notesTable);
      const noteToDelete = notesAtStart[0];

      await api.delete(`/api/notes/${noteToDelete.id}`).expect(204);

      const notesAtEnd: Note[] = await db.select().from(notesTable);

      const ids = notesAtEnd.map(n => n.id);
      expect(!ids.includes(noteToDelete.id));

      expect(notesAtEnd.length).toStrictEqual(initialData.length - 1);
    });
});

describe('PUT /api/notes/:id', () => {
  it('fails with status code 404 if note does not exist', async () => {
    const invalidId = initialData.length + 500;
    const updateData = {
      content: "test",
    };

    await api
      .put(`/api/notes/${invalidId}`)
      .send(updateData)
      .expect(404);
  });

  it('fails with status code 400 if data invalid', async () => {
    const notesAtStart = await db.select().from(notesTable);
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
    const notesAtStart = await db.select().from(notesTable);
    const noteToUpdate = notesAtStart[0];

    const updatedFields = {
      content: noteToUpdate.content,
      important: !noteToUpdate.important
    };

    await api
      .put(`/api/notes/${noteToUpdate.id}`)
      .send(updatedFields)
      .expect(201);
  });
});

afterAll(async () => {
  await db.$client.end();
});