import { it, describe, expect } from 'vitest';
import supertest from 'supertest';
import app from '../app.js';
import { Note } from '../db/schema.js';

const api = supertest(app);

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
    expect(returned_notes.length).toEqual(7);
  });
});
