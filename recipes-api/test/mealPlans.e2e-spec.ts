import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import {
  DatabaseProvider,
  DrizzleAsyncProvider,
} from '../src/drizzle/drizzle.provider';
import { createTestApp } from './helpers/create-app';
import { login, loginAdmin } from './helpers/login';
import testAuthHeader from './helpers/testAuthHeader';
import { clearMealPlans, seedMealPlans } from './seeds/mealPlans';
import { clearRecipes, seedRecipes } from './seeds/recipes';
import { clearUsers, seedUsers } from './seeds/users';

const SPAGHETTI = { id: 1, name: 'Spaghetti bolognese', servings: 4 };
const SOUP = { id: 2, name: 'Uiensoep', servings: 2 };

const USER_PLAN = {
  id: 1,
  userId: 1,
  weekStart: '2026-12-14',
  recipes: [
    { day: 1, servings: 2, recipe: SPAGHETTI },
    { day: 3, servings: 4, recipe: SOUP },
  ],
};

const ADMIN_PLAN = {
  id: 2,
  userId: 2,
  weekStart: '2026-12-21',
  recipes: [{ day: 5, servings: 2, recipe: SOUP }],
};

describe('Meal plans', () => {
  let app: INestApplication;
  let drizzle: DatabaseProvider;
  let userToken: string;
  let adminToken: string;

  const url = '/api/meal-plans';

  beforeAll(async () => {
    app = await createTestApp();
    drizzle = app.get(DrizzleAsyncProvider);
    await seedUsers(app, drizzle);
    userToken = await login(app);
    adminToken = await loginAdmin(app);
  });

  beforeEach(async () => {
    await seedRecipes(drizzle);
    await seedMealPlans(drizzle);
  });

  afterEach(async () => {
    await clearMealPlans(drizzle);
    await clearRecipes(drizzle);
  });

  afterAll(async () => {
    await clearUsers(drizzle);
    await app.close();
  });

  describe('GET /api/meal-plans', () => {
    it('should 200 and return only the meal plans of the user', async () => {
      const response = await request(app.getHttpServer())
        .get(url)
        .auth(userToken, { type: 'bearer' });

      expect(response.statusCode).toBe(200);
      expect(response.body).toEqual({ items: [USER_PLAN] });
    });

    it('should 200 and return all meal plans for an admin', async () => {
      const response = await request(app.getHttpServer())
        .get(url)
        .auth(adminToken, { type: 'bearer' });

      expect(response.statusCode).toBe(200);
      expect(response.body).toEqual({ items: [USER_PLAN, ADMIN_PLAN] });
    });

    testAuthHeader(() => request(app.getHttpServer()).get(url));
  });

  describe('GET /api/meal-plans/:id', () => {
    it('should 200 and return the meal plan with its recipes', async () => {
      const response = await request(app.getHttpServer())
        .get(`${url}/1`)
        .auth(userToken, { type: 'bearer' });

      expect(response.statusCode).toBe(200);
      expect(response.body).toEqual(USER_PLAN);
    });

    it('should 404 for a meal plan of another user', async () => {
      const response = await request(app.getHttpServer())
        .get(`${url}/2`)
        .auth(userToken, { type: 'bearer' });

      expect(response.statusCode).toBe(404);
      expect(response.body.message).toBe('No meal plan with this id exists');
    });

    it('should 200 for an admin requesting a meal plan of another user', async () => {
      const response = await request(app.getHttpServer())
        .get(`${url}/1`)
        .auth(adminToken, { type: 'bearer' });

      expect(response.statusCode).toBe(200);
      expect(response.body).toEqual(USER_PLAN);
    });

    it('should 404 for a meal plan that does not exist', async () => {
      const response = await request(app.getHttpServer())
        .get(`${url}/123`)
        .auth(userToken, { type: 'bearer' });

      expect(response.statusCode).toBe(404);
    });

    it('should 400 with an invalid id', async () => {
      const response = await request(app.getHttpServer())
        .get(`${url}/invalid`)
        .auth(userToken, { type: 'bearer' });

      expect(response.statusCode).toBe(400);
    });

    testAuthHeader(() => request(app.getHttpServer()).get(`${url}/1`));
  });

  describe('POST /api/meal-plans', () => {
    const newPlan = {
      weekStart: '2026-12-28',
      recipes: [
        { recipeId: 2, day: 2, servings: 1 },
        { recipeId: 1, day: 1, servings: 8 },
      ],
    };

    it('should 201 and create the meal plan for the signed in user', async () => {
      const response = await request(app.getHttpServer())
        .post(url)
        .auth(userToken, { type: 'bearer' })
        .send(newPlan);

      expect(response.statusCode).toBe(201);
      expect(response.body).toEqual({
        id: expect.any(Number),
        userId: 1,
        weekStart: '2026-12-28',
        // gesorteerd op dag
        recipes: [
          { day: 1, servings: 8, recipe: SPAGHETTI },
          { day: 2, servings: 1, recipe: SOUP },
        ],
      });
    });

    it('should 201 with an empty week', async () => {
      const response = await request(app.getHttpServer())
        .post(url)
        .auth(userToken, { type: 'bearer' })
        .send({ weekStart: '2026-12-28', recipes: [] });

      expect(response.statusCode).toBe(201);
      expect(response.body.recipes).toEqual([]);
    });

    it('should 404 with an unknown recipe', async () => {
      const response = await request(app.getHttpServer())
        .post(url)
        .auth(userToken, { type: 'bearer' })
        .send({
          weekStart: '2026-12-28',
          recipes: [{ recipeId: 999, day: 1, servings: 2 }],
        });

      expect(response.statusCode).toBe(404);
      expect(response.body.message).toBe('No recipe with this id exists');
    });

    it('should 400 with an invalid date, day or duplicate recipe', async () => {
      const response = await request(app.getHttpServer())
        .post(url)
        .auth(userToken, { type: 'bearer' })
        .send({
          weekStart: '14/12/2026',
          recipes: [
            { recipeId: 1, day: 8, servings: 2 },
            { recipeId: 1, day: 8, servings: 0 },
          ],
        });

      expect(response.statusCode).toBe(400);
      const errors = response.body.details.body;
      expect(errors).toHaveProperty('weekStart');
      expect(errors).toHaveProperty('recipes');
      expect(errors).toHaveProperty(['recipes.0.day']);
      expect(errors).toHaveProperty(['recipes.1.servings']);
    });

    it('should 400 when recipes are missing', async () => {
      const response = await request(app.getHttpServer())
        .post(url)
        .auth(userToken, { type: 'bearer' })
        .send({ weekStart: '2026-12-28' });

      expect(response.statusCode).toBe(400);
      expect(response.body.details.body).toHaveProperty('recipes');
    });

    testAuthHeader(() => request(app.getHttpServer()).post(url).send(newPlan));
  });

  describe('PUT /api/meal-plans/:id', () => {
    const update = {
      weekStart: '2026-12-07',
      recipes: [{ recipeId: 2, day: 7, servings: 3 }],
    };

    it('should 200 and replace the planned recipes', async () => {
      const response = await request(app.getHttpServer())
        .put(`${url}/1`)
        .auth(userToken, { type: 'bearer' })
        .send(update);

      expect(response.statusCode).toBe(200);
      expect(response.body).toEqual({
        id: 1,
        userId: 1,
        weekStart: '2026-12-07',
        recipes: [{ day: 7, servings: 3, recipe: SOUP }],
      });
    });

    it('should 404 for a meal plan of another user', async () => {
      const response = await request(app.getHttpServer())
        .put(`${url}/2`)
        .auth(userToken, { type: 'bearer' })
        .send(update);

      expect(response.statusCode).toBe(404);
    });

    it('should 404 with an unknown recipe and keep the old recipes', async () => {
      const response = await request(app.getHttpServer())
        .put(`${url}/1`)
        .auth(userToken, { type: 'bearer' })
        .send({ ...update, recipes: [{ recipeId: 999, day: 1, servings: 1 }] });

      expect(response.statusCode).toBe(404);

      const plan = await request(app.getHttpServer())
        .get(`${url}/1`)
        .auth(userToken, { type: 'bearer' });
      expect(plan.body).toEqual(USER_PLAN);
    });

    it('should 400 with invalid data', async () => {
      const response = await request(app.getHttpServer())
        .put(`${url}/1`)
        .auth(userToken, { type: 'bearer' })
        .send({ ...update, weekStart: 'morgen' });

      expect(response.statusCode).toBe(400);
    });

    testAuthHeader(() =>
      request(app.getHttpServer()).put(`${url}/1`).send(update),
    );
  });

  describe('DELETE /api/meal-plans/:id', () => {
    it('should 204 and delete the meal plan', async () => {
      const response = await request(app.getHttpServer())
        .delete(`${url}/1`)
        .auth(userToken, { type: 'bearer' });

      expect(response.statusCode).toBe(204);

      const all = await request(app.getHttpServer())
        .get(url)
        .auth(userToken, { type: 'bearer' });
      expect(all.body.items).toEqual([]);
    });

    it('should 404 for a meal plan of another user', async () => {
      const response = await request(app.getHttpServer())
        .delete(`${url}/2`)
        .auth(userToken, { type: 'bearer' });

      expect(response.statusCode).toBe(404);
    });

    testAuthHeader(() => request(app.getHttpServer()).delete(`${url}/1`));
  });

  describe('GET /api/meal-plans/:id/shopping-list', () => {
    it('should 200 and sum the ingredients, scaled to the planned servings', async () => {
      const response = await request(app.getHttpServer())
        .get(`${url}/1/shopping-list`)
        .auth(userToken, { type: 'bearer' });

      // spaghetti voor 2 (recept voor 4) + uiensoep voor 4 (recept voor 2)
      expect(response.statusCode).toBe(200);
      expect(response.body).toEqual({
        items: [
          { ingredientId: 2, ingredientName: 'Gehakt', amount: 250, unit: 'g' },
          // 1 l x 2 = 2000 ml -> terug naar liter
          { ingredientId: 4, ingredientName: 'Melk', amount: 2, unit: 'l' },
          {
            ingredientId: 1,
            ingredientName: 'Spaghetti',
            amount: 200,
            unit: 'g',
          },
          // 0,5 (spaghetti) + 6 (soep)
          { ingredientId: 3, ingredientName: 'Ui', amount: 6.5, unit: 'stuk' },
        ],
      });
    });

    it('should 200 with an empty list for an empty week', async () => {
      const created = await request(app.getHttpServer())
        .post(url)
        .auth(userToken, { type: 'bearer' })
        .send({ weekStart: '2026-12-28', recipes: [] });

      const response = await request(app.getHttpServer())
        .get(`${url}/${created.body.id}/shopping-list`)
        .auth(userToken, { type: 'bearer' });

      expect(response.statusCode).toBe(200);
      expect(response.body).toEqual({ items: [] });
    });

    it('should 404 for a meal plan of another user', async () => {
      const response = await request(app.getHttpServer())
        .get(`${url}/2/shopping-list`)
        .auth(userToken, { type: 'bearer' });

      expect(response.statusCode).toBe(404);
    });

    testAuthHeader(() =>
      request(app.getHttpServer()).get(`${url}/1/shopping-list`),
    );
  });
});
