import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import {
  DatabaseProvider,
  DrizzleAsyncProvider,
} from '../src/drizzle/drizzle.provider';
import { createTestApp } from './helpers/create-app';
import { login, loginAdmin } from './helpers/login';
import testAuthHeader from './helpers/testAuthHeader';
import { clearUsers, seedUsers } from './seeds/users';

const TEST_USER = { id: 1, name: 'Test User', email: 'test.user@hogent.be' };
const ADMIN_USER = { id: 2, name: 'Admin User', email: 'admin.user@hogent.be' };

describe('Users', () => {
  let app: INestApplication;
  let drizzle: DatabaseProvider;
  let userToken: string;
  let adminToken: string;

  const url = '/api/users';

  // elke test opnieuw: sommige testen passen de gebruikers aan
  beforeEach(async () => {
    await seedUsers(app, drizzle);
    userToken = await login(app);
    adminToken = await loginAdmin(app);
  });

  afterEach(async () => {
    await clearUsers(drizzle);
  });

  beforeAll(async () => {
    app = await createTestApp();
    drizzle = app.get(DrizzleAsyncProvider);
  });

  afterAll(async () => {
    await app.close();
  });

  describe('POST /api/users', () => {
    const newUser = {
      name: 'Nieuwe Gebruiker',
      email: 'nieuw@hogent.be',
      password: 'supergeheim',
    };

    it('should 201 and return a token for the new user', async () => {
      const response = await request(app.getHttpServer())
        .post(url)
        .send(newUser);

      expect(response.statusCode).toBe(201);
      expect(response.body.token).toEqual(expect.any(String));

      const me = await request(app.getHttpServer())
        .get(`${url}/me`)
        .auth(response.body.token, { type: 'bearer' });
      expect(me.body).toEqual({
        id: expect.any(Number),
        name: newUser.name,
        email: newUser.email,
      });
    });

    it('should 409 when the email already exists', async () => {
      const response = await request(app.getHttpServer())
        .post(url)
        .send({ ...newUser, email: TEST_USER.email });

      expect(response.statusCode).toBe(409);
      expect(response.body.message).toBe(
        'A user with this email already exists',
      );
    });

    it('should 400 with invalid data', async () => {
      const response = await request(app.getHttpServer())
        .post(url)
        .send({ name: 'A', email: 'geen-email', password: 'kort' });

      expect(response.statusCode).toBe(400);
      const errors = response.body.details.body;
      expect(errors).toHaveProperty('name');
      expect(errors).toHaveProperty('email');
      expect(errors).toHaveProperty('password');
    });
  });

  describe('GET /api/users', () => {
    it('should 200 and return all users without password for an admin', async () => {
      const response = await request(app.getHttpServer())
        .get(url)
        .auth(adminToken, { type: 'bearer' });

      expect(response.statusCode).toBe(200);
      expect(response.body.items).toEqual([TEST_USER, ADMIN_USER]);
    });

    it('should 403 for a user who is not an admin', async () => {
      const response = await request(app.getHttpServer())
        .get(url)
        .auth(userToken, { type: 'bearer' });

      expect(response.statusCode).toBe(403);
      expect(response.body.message).toBe(
        'You do not have access to this resource',
      );
    });

    testAuthHeader(() => request(app.getHttpServer()).get(url));
  });

  describe('GET /api/users/:id', () => {
    it("should 200 and return the signed in user for 'me'", async () => {
      const response = await request(app.getHttpServer())
        .get(`${url}/me`)
        .auth(userToken, { type: 'bearer' });

      expect(response.statusCode).toBe(200);
      expect(response.body).toEqual(TEST_USER);
    });

    it('should 200 for the own id', async () => {
      const response = await request(app.getHttpServer())
        .get(`${url}/1`)
        .auth(userToken, { type: 'bearer' });

      expect(response.statusCode).toBe(200);
      expect(response.body).toEqual(TEST_USER);
    });

    it('should 404 when a user requests another user', async () => {
      const response = await request(app.getHttpServer())
        .get(`${url}/2`)
        .auth(userToken, { type: 'bearer' });

      expect(response.statusCode).toBe(404);
      expect(response.body.message).toBe('No user with this id exists');
    });

    it('should 200 when an admin requests another user', async () => {
      const response = await request(app.getHttpServer())
        .get(`${url}/1`)
        .auth(adminToken, { type: 'bearer' });

      expect(response.statusCode).toBe(200);
      expect(response.body).toEqual(TEST_USER);
    });

    it('should 404 when an admin requests a user that does not exist', async () => {
      const response = await request(app.getHttpServer())
        .get(`${url}/123`)
        .auth(adminToken, { type: 'bearer' });

      expect(response.statusCode).toBe(404);
    });

    it('should 400 with an invalid id', async () => {
      const response = await request(app.getHttpServer())
        .get(`${url}/invalid`)
        .auth(adminToken, { type: 'bearer' });

      expect(response.statusCode).toBe(400);
    });

    testAuthHeader(() => request(app.getHttpServer()).get(`${url}/me`));
  });

  describe('PUT /api/users/:id', () => {
    const update = { name: 'Andere Naam', email: 'andere@hogent.be' };

    it("should 200 and update the signed in user via 'me'", async () => {
      const response = await request(app.getHttpServer())
        .put(`${url}/me`)
        .auth(userToken, { type: 'bearer' })
        .send(update);

      expect(response.statusCode).toBe(200);
      expect(response.body).toEqual({ id: 1, ...update });
    });

    it('should 409 when the email belongs to another user', async () => {
      const response = await request(app.getHttpServer())
        .put(`${url}/me`)
        .auth(userToken, { type: 'bearer' })
        .send({ ...update, email: ADMIN_USER.email });

      expect(response.statusCode).toBe(409);
    });

    it('should 404 when a user updates another user', async () => {
      const response = await request(app.getHttpServer())
        .put(`${url}/2`)
        .auth(userToken, { type: 'bearer' })
        .send(update);

      expect(response.statusCode).toBe(404);
    });

    testAuthHeader(() =>
      request(app.getHttpServer()).put(`${url}/me`).send(update),
    );
  });

  describe('DELETE /api/users/:id', () => {
    it("should 204 and delete the signed in user via 'me'", async () => {
      const response = await request(app.getHttpServer())
        .delete(`${url}/me`)
        .auth(userToken, { type: 'bearer' });

      expect(response.statusCode).toBe(204);

      const all = await request(app.getHttpServer())
        .get(url)
        .auth(adminToken, { type: 'bearer' });
      expect(all.body.items).toEqual([ADMIN_USER]);
    });

    it('should 404 when a user deletes another user', async () => {
      const response = await request(app.getHttpServer())
        .delete(`${url}/2`)
        .auth(userToken, { type: 'bearer' });

      expect(response.statusCode).toBe(404);
    });

    it('should 404 when an admin deletes a user that does not exist', async () => {
      const response = await request(app.getHttpServer())
        .delete(`${url}/123`)
        .auth(adminToken, { type: 'bearer' });

      expect(response.statusCode).toBe(404);
    });

    testAuthHeader(() => request(app.getHttpServer()).delete(`${url}/me`));
  });
});
