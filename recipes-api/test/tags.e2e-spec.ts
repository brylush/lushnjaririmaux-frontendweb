import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import {
  DatabaseProvider,
  DrizzleAsyncProvider,
} from '../src/drizzle/drizzle.provider';
import { createTestApp } from './helpers/create-app';
import { login } from './helpers/login';
import testAuthHeader from './helpers/testAuthHeader';
import { clearRecipes, TAGS_SEED, seedRecipes } from './seeds/recipes';
import { clearUsers, seedUsers } from './seeds/users';

describe('Tags', () => {
  let app: INestApplication;
  let drizzle: DatabaseProvider;
  let authToken: string;

  const url = '/api/tags';

  beforeAll(async () => {
    app = await createTestApp();
    drizzle = app.get(DrizzleAsyncProvider);
    await seedUsers(app, drizzle);
    authToken = await login(app);
  });

  beforeEach(async () => {
    await seedRecipes(drizzle);
  });

  afterEach(async () => {
    await clearRecipes(drizzle);
  });

  afterAll(async () => {
    await clearUsers(drizzle);
    await app.close();
  });

  describe('GET /api/tags', () => {
    it('should 200 and return all tags sorted by name', async () => {
      const response = await request(app.getHttpServer())
        .get(url)
        .auth(authToken, { type: 'bearer' });

      expect(response.statusCode).toBe(200);
      expect(response.body.items).toEqual(
        [...TAGS_SEED].sort((a, b) => a.name.localeCompare(b.name)),
      );
    });

    testAuthHeader(() => request(app.getHttpServer()).get(url));
  });

  describe('GET /api/tags/:id', () => {
    it('should 200 and return the tag', async () => {
      const response = await request(app.getHttpServer())
        .get(`${url}/1`)
        .auth(authToken, { type: 'bearer' });

      expect(response.statusCode).toBe(200);
      expect(response.body).toEqual({ id: 1, name: 'pasta' });
    });

    it('should 404 for a tag that does not exist', async () => {
      const response = await request(app.getHttpServer())
        .get(`${url}/123`)
        .auth(authToken, { type: 'bearer' });

      expect(response.statusCode).toBe(404);
      expect(response.body.message).toBe('No tag with this id exists');
    });

    testAuthHeader(() => request(app.getHttpServer()).get(`${url}/1`));
  });

  describe('POST /api/tags', () => {
    it('should 201 and return the created tag', async () => {
      const response = await request(app.getHttpServer())
        .post(url)
        .auth(authToken, { type: 'bearer' })
        .send({ name: 'zomer' });

      expect(response.statusCode).toBe(201);
      expect(response.body).toEqual({ id: expect.any(Number), name: 'zomer' });
    });

    it('should 409 when the name already exists', async () => {
      const response = await request(app.getHttpServer())
        .post(url)
        .auth(authToken, { type: 'bearer' })
        .send({ name: 'pasta' });

      expect(response.statusCode).toBe(409);
      expect(response.body.message).toBe('A tag with this name already exists');
    });

    it('should 400 with an empty name', async () => {
      const response = await request(app.getHttpServer())
        .post(url)
        .auth(authToken, { type: 'bearer' })
        .send({ name: '' });

      expect(response.statusCode).toBe(400);
      expect(response.body.details.body).toHaveProperty('name');
    });

    testAuthHeader(() =>
      request(app.getHttpServer()).post(url).send({ name: 'zomer' }),
    );
  });

  describe('PUT /api/tags/:id', () => {
    it('should 200 and return the updated tag', async () => {
      const response = await request(app.getHttpServer())
        .put(`${url}/1`)
        .auth(authToken, { type: 'bearer' })
        .send({ name: 'verse pasta' });

      expect(response.statusCode).toBe(200);
      expect(response.body).toEqual({ id: 1, name: 'verse pasta' });
    });

    it('should 404 for a tag that does not exist', async () => {
      const response = await request(app.getHttpServer())
        .put(`${url}/123`)
        .auth(authToken, { type: 'bearer' })
        .send({ name: 'zomer' });

      expect(response.statusCode).toBe(404);
    });

    testAuthHeader(() =>
      request(app.getHttpServer()).put(`${url}/1`).send({ name: 'zomer' }),
    );
  });

  describe('DELETE /api/tags/:id', () => {
    it('should 204 for a tag that is not used', async () => {
      const created = await request(app.getHttpServer())
        .post(url)
        .auth(authToken, { type: 'bearer' })
        .send({ name: 'zomer' });

      const response = await request(app.getHttpServer())
        .delete(`${url}/${created.body.id}`)
        .auth(authToken, { type: 'bearer' });

      expect(response.statusCode).toBe(204);
    });

    // cascade: een tag verwijderen haalt hem ook weg bij de recepten
    it('should 204 and remove a used tag from its recipes', async () => {
      const response = await request(app.getHttpServer())
        .delete(`${url}/1`)
        .auth(authToken, { type: 'bearer' });

      expect(response.statusCode).toBe(204);

      const recipe = await request(app.getHttpServer())
        .get('/api/recipes/1')
        .auth(authToken, { type: 'bearer' });
      expect(recipe.body.tags).toEqual([]);
    });

    it('should 404 for a tag that does not exist', async () => {
      const response = await request(app.getHttpServer())
        .delete(`${url}/123`)
        .auth(authToken, { type: 'bearer' });

      expect(response.statusCode).toBe(404);
    });

    testAuthHeader(() => request(app.getHttpServer()).delete(`${url}/1`));
  });
});
