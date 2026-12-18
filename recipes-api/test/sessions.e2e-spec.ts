import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import {
  DatabaseProvider,
  DrizzleAsyncProvider,
} from '../src/drizzle/drizzle.provider';
import { createTestApp } from './helpers/create-app';
import { clearUsers, seedUsers } from './seeds/users';

describe('Sessions', () => {
  let app: INestApplication;
  let drizzle: DatabaseProvider;

  const url = '/api/sessions';

  beforeAll(async () => {
    app = await createTestApp();
    drizzle = app.get(DrizzleAsyncProvider);
    await seedUsers(app, drizzle);
  });

  afterAll(async () => {
    await clearUsers(drizzle);
    await app.close();
  });

  describe('POST /api/sessions', () => {
    it('should 200 and return a token that works on a protected route', async () => {
      const response = await request(app.getHttpServer())
        .post(url)
        .send({ email: 'test.user@hogent.be', password: '12345678' });

      expect(response.statusCode).toBe(200);
      expect(response.body.token).toEqual(expect.any(String));

      const me = await request(app.getHttpServer())
        .get('/api/users/me')
        .auth(response.body.token, { type: 'bearer' });
      expect(me.body.email).toBe('test.user@hogent.be');
    });

    it('should 401 with a wrong password', async () => {
      const response = await request(app.getHttpServer())
        .post(url)
        .send({ email: 'test.user@hogent.be', password: 'verkeerd' });

      expect(response.statusCode).toBe(401);
      expect(response.body.message).toBe(
        'The given email and password do not match',
      );
    });

    it('should 401 with an unknown email', async () => {
      const response = await request(app.getHttpServer())
        .post(url)
        .send({ email: 'niemand@hogent.be', password: '12345678' });

      expect(response.statusCode).toBe(401);
      expect(response.body.message).toBe(
        'The given email and password do not match',
      );
    });

    it('should 400 with an invalid email', async () => {
      const response = await request(app.getHttpServer())
        .post(url)
        .send({ email: 'geen-email', password: '12345678' });

      expect(response.statusCode).toBe(400);
      expect(response.body.details.body).toHaveProperty('email');
    });
  });
});
