import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import {
  DatabaseProvider,
  DrizzleAsyncProvider,
} from '../src/drizzle/drizzle.provider';
import { createTestApp } from './helpers/create-app';
import { login } from './helpers/login';
import testAuthHeader from './helpers/testAuthHeader';
import { clearRecipes, INGREDIENTS_SEED, seedRecipes } from './seeds/recipes';
import { clearUsers, seedUsers } from './seeds/users';

describe('Ingredients', () => {
  let app: INestApplication;
  let drizzle: DatabaseProvider;
  let authToken: string;

  const url = '/api/ingredients';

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

  describe('GET /api/ingredients', () => {
    it('should 200 and return all ingredients sorted by name', async () => {
      const response = await request(app.getHttpServer())
        .get(url)
        .auth(authToken, { type: 'bearer' });

      expect(response.statusCode).toBe(200);
      expect(response.body.items).toEqual(
        [...INGREDIENTS_SEED].sort((a, b) => a.name.localeCompare(b.name)),
      );
    });

    testAuthHeader(() => request(app.getHttpServer()).get(url));
  });

  describe('GET /api/ingredients/:id', () => {
    it('should 200 and return the ingredient', async () => {
      const response = await request(app.getHttpServer())
        .get(`${url}/1`)
        .auth(authToken, { type: 'bearer' });

      expect(response.statusCode).toBe(200);
      expect(response.body).toEqual({ id: 1, name: 'Spaghetti' });
    });

    it('should 404 for an ingredient that does not exist', async () => {
      const response = await request(app.getHttpServer())
        .get(`${url}/123`)
        .auth(authToken, { type: 'bearer' });

      expect(response.statusCode).toBe(404);
      expect(response.body.message).toBe('No ingredient with this id exists');
    });

    testAuthHeader(() => request(app.getHttpServer()).get(`${url}/1`));
  });

  describe('POST /api/ingredients', () => {
    it('should 201 and return the created ingredient', async () => {
      const response = await request(app.getHttpServer())
        .post(url)
        .auth(authToken, { type: 'bearer' })
        .send({ name: 'Look' });

      expect(response.statusCode).toBe(201);
      expect(response.body).toEqual({ id: expect.any(Number), name: 'Look' });
    });

    it('should 409 when the name already exists', async () => {
      const response = await request(app.getHttpServer())
        .post(url)
        .auth(authToken, { type: 'bearer' })
        .send({ name: 'Spaghetti' });

      expect(response.statusCode).toBe(409);
      expect(response.body.message).toBe(
        'An ingredient with this name already exists',
      );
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
      request(app.getHttpServer()).post(url).send({ name: 'Look' }),
    );
  });

  describe('PUT /api/ingredients/:id', () => {
    it('should 200 and return the updated ingredient', async () => {
      const response = await request(app.getHttpServer())
        .put(`${url}/1`)
        .auth(authToken, { type: 'bearer' })
        .send({ name: 'Volkoren spaghetti' });

      expect(response.statusCode).toBe(200);
      expect(response.body).toEqual({ id: 1, name: 'Volkoren spaghetti' });
    });

    it('should 404 for an ingredient that does not exist', async () => {
      const response = await request(app.getHttpServer())
        .put(`${url}/123`)
        .auth(authToken, { type: 'bearer' })
        .send({ name: 'Look' });

      expect(response.statusCode).toBe(404);
    });

    testAuthHeader(() =>
      request(app.getHttpServer()).put(`${url}/1`).send({ name: 'Look' }),
    );
  });

  describe('DELETE /api/ingredients/:id', () => {
    it('should 204 for an ingredient that is not used', async () => {
      const created = await request(app.getHttpServer())
        .post(url)
        .auth(authToken, { type: 'bearer' })
        .send({ name: 'Look' });

      const response = await request(app.getHttpServer())
        .delete(`${url}/${created.body.id}`)
        .auth(authToken, { type: 'bearer' });

      expect(response.statusCode).toBe(204);
    });

    it('should 409 for an ingredient that is still used in a recipe', async () => {
      const response = await request(app.getHttpServer())
        .delete(`${url}/1`)
        .auth(authToken, { type: 'bearer' });

      expect(response.statusCode).toBe(409);
      expect(response.body.message).toBe(
        'This ingredient is still used in a recipe',
      );
    });

    it('should 404 for an ingredient that does not exist', async () => {
      const response = await request(app.getHttpServer())
        .delete(`${url}/123`)
        .auth(authToken, { type: 'bearer' });

      expect(response.statusCode).toBe(404);
    });

    testAuthHeader(() => request(app.getHttpServer()).delete(`${url}/1`));
  });
});
