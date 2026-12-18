import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import {
  DatabaseProvider,
  DrizzleAsyncProvider,
} from '../src/drizzle/drizzle.provider';
import { createTestApp, storageMock } from './helpers/create-app';
import { login } from './helpers/login';
import testAuthHeader from './helpers/testAuthHeader';
import { clearRecipes, seedRecipes } from './seeds/recipes';
import { clearUsers, seedUsers } from './seeds/users';

// kleinste geldige PNG (1x1 pixel): de FileTypeValidator kijkt naar de echte inhoud
const PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
  'base64',
);

const SPAGHETTI = {
  id: 1,
  name: 'Spaghetti bolognese',
  description: 'Pasta met gehakt.',
  servings: 4,
  imageUrl: null,
  tags: [{ id: 1, name: 'pasta' }],
};

const SOUP = {
  id: 2,
  name: 'Uiensoep',
  description: 'Soep met veel ui.',
  servings: 2,
  imageUrl: 'http://localhost:3000/api/recipes/2/image?v=soep.jpg',
  tags: [{ id: 2, name: 'snel' }],
};

describe('Recipes', () => {
  let app: INestApplication;
  let drizzle: DatabaseProvider;
  let authToken: string;

  const url = '/api/recipes';

  beforeAll(async () => {
    app = await createTestApp();
    drizzle = app.get(DrizzleAsyncProvider);
    await seedUsers(app, drizzle);
    authToken = await login(app);
  });

  // elke test start van dezelfde data, ook als een vorige test iets aanpaste
  beforeEach(async () => {
    await seedRecipes(drizzle);
    jest.clearAllMocks();
  });

  afterEach(async () => {
    await clearRecipes(drizzle);
  });

  afterAll(async () => {
    await clearUsers(drizzle);
    await app.close();
  });

  describe('GET /api/recipes', () => {
    // zonder stappen: SPAGHETTI en SOUP hebben geen instructions, toEqual faalt bij een extra veld
    it('should 200 and return all recipes with their tags and image URL', async () => {
      const response = await request(app.getHttpServer())
        .get(url)
        .auth(authToken, { type: 'bearer' });

      expect(response.statusCode).toBe(200);
      expect(response.body.items).toEqual(
        expect.arrayContaining([SPAGHETTI, SOUP]),
      );
      expect(response.body.items).toHaveLength(2);
    });

    testAuthHeader(() => request(app.getHttpServer()).get(url));
  });

  describe('GET /api/recipes/:id', () => {
    it('should 200 and return the recipe with its ingredients', async () => {
      const response = await request(app.getHttpServer())
        .get(`${url}/1`)
        .auth(authToken, { type: 'bearer' });

      expect(response.statusCode).toBe(200);
      expect(response.body).toEqual({
        ...SPAGHETTI,
        instructions: ['Kook de pasta.', 'Bak het gehakt.'],
        ingredients: expect.arrayContaining([
          { id: 1, name: 'Spaghetti', amount: 400, unit: 'g' },
          { id: 2, name: 'Gehakt', amount: 500, unit: 'g' },
          { id: 3, name: 'Ui', amount: 1, unit: 'stuk' },
        ]),
      });
      expect(response.body.ingredients).toHaveLength(3);
    });

    it('should 404 when requesting a recipe that does not exist', async () => {
      const response = await request(app.getHttpServer())
        .get(`${url}/123`)
        .auth(authToken, { type: 'bearer' });

      expect(response.statusCode).toBe(404);
      expect(response.body.message).toBe('No recipe with this id exists');
    });

    it('should 400 with an invalid recipe id', async () => {
      const response = await request(app.getHttpServer())
        .get(`${url}/invalid`)
        .auth(authToken, { type: 'bearer' });

      expect(response.statusCode).toBe(400);
    });

    testAuthHeader(() => request(app.getHttpServer()).get(`${url}/1`));
  });

  describe('POST /api/recipes', () => {
    const newRecipe = {
      name: 'Pasta met ui',
      description: 'Heel eenvoudig.',
      servings: 2,
      ingredients: [
        { ingredientId: 1, amount: 200, unit: 'g' },
        { ingredientId: 3, amount: 2, unit: 'stuk' },
      ],
      instructions: ['Kook de pasta.', 'Bak de ui.'],
      tagIds: [1, 2],
    };

    it('should 201 and return the created recipe with ingredients and tags', async () => {
      const response = await request(app.getHttpServer())
        .post(url)
        .auth(authToken, { type: 'bearer' })
        .send(newRecipe);

      expect(response.statusCode).toBe(201);
      expect(response.body).toEqual({
        id: expect.any(Number),
        name: 'Pasta met ui',
        description: 'Heel eenvoudig.',
        servings: 2,
        imageUrl: null,
        instructions: ['Kook de pasta.', 'Bak de ui.'],
        tags: expect.arrayContaining([
          { id: 1, name: 'pasta' },
          { id: 2, name: 'snel' },
        ]),
        ingredients: expect.arrayContaining([
          { id: 1, name: 'Spaghetti', amount: 200, unit: 'g' },
          { id: 3, name: 'Ui', amount: 2, unit: 'stuk' },
        ]),
      });
    });

    it('should 201 without ingredients and tags', async () => {
      const response = await request(app.getHttpServer())
        .post(url)
        .auth(authToken, { type: 'bearer' })
        .send({ name: 'Water', description: 'Gewoon water.', servings: 1 });

      expect(response.statusCode).toBe(201);
      expect(response.body.ingredients).toEqual([]);
      expect(response.body.tags).toEqual([]);
      expect(response.body.instructions).toEqual([]);
    });

    it('should 400 with an empty step', async () => {
      const response = await request(app.getHttpServer())
        .post(url)
        .auth(authToken, { type: 'bearer' })
        .send({ ...newRecipe, instructions: ['Kook de pasta.', ''] });

      expect(response.statusCode).toBe(400);
      expect(response.body.details.body).toHaveProperty('instructions');
    });

    it('should 404 with an unknown ingredient and not save the recipe', async () => {
      const response = await request(app.getHttpServer())
        .post(url)
        .auth(authToken, { type: 'bearer' })
        .send({
          ...newRecipe,
          ingredients: [{ ingredientId: 999, amount: 1, unit: 'g' }],
        });

      expect(response.statusCode).toBe(404);
      expect(response.body.message).toBe('No ingredient with this id exists');

      // de transactie is teruggedraaid
      const all = await request(app.getHttpServer())
        .get(url)
        .auth(authToken, { type: 'bearer' });
      expect(all.body.items).toHaveLength(2);
    });

    it('should 404 with an unknown tag', async () => {
      const response = await request(app.getHttpServer())
        .post(url)
        .auth(authToken, { type: 'bearer' })
        .send({ ...newRecipe, tagIds: [999] });

      expect(response.statusCode).toBe(404);
      expect(response.body.message).toBe('No tag with this id exists');
    });

    it('should 400 when required fields are missing', async () => {
      const response = await request(app.getHttpServer())
        .post(url)
        .auth(authToken, { type: 'bearer' })
        .send({ description: 'Geen naam', servings: 0 });

      expect(response.statusCode).toBe(400);
      expect(response.body.details.body).toHaveProperty('name');
      expect(response.body.details.body).toHaveProperty('servings');
    });

    it('should 400 with an invalid unit or a duplicate ingredient', async () => {
      const response = await request(app.getHttpServer())
        .post(url)
        .auth(authToken, { type: 'bearer' })
        .send({
          ...newRecipe,
          ingredients: [
            { ingredientId: 1, amount: 200, unit: 'kopjes' },
            { ingredientId: 1, amount: 100, unit: 'g' },
          ],
        });

      expect(response.statusCode).toBe(400);
      expect(response.body.details.body).toHaveProperty('ingredients');
      expect(response.body.details.body).toHaveProperty(['ingredients.0.unit']);
    });

    testAuthHeader(() =>
      request(app.getHttpServer()).post(url).send(newRecipe),
    );
  });

  describe('PUT /api/recipes/:id', () => {
    const update = {
      name: 'Spaghetti bolognese deluxe',
      description: 'Met extra gehakt.',
      servings: 6,
    };

    it('should 200 and keep ingredients, tags and steps when they are omitted', async () => {
      const response = await request(app.getHttpServer())
        .put(`${url}/1`)
        .auth(authToken, { type: 'bearer' })
        .send(update);

      expect(response.statusCode).toBe(200);
      expect(response.body).toMatchObject({ id: 1, ...update });
      expect(response.body.ingredients).toHaveLength(3);
      expect(response.body.tags).toEqual([{ id: 1, name: 'pasta' }]);
      expect(response.body.instructions).toEqual([
        'Kook de pasta.',
        'Bak het gehakt.',
      ]);
    });

    it('should 200 and replace the ingredients and tags that are given', async () => {
      const response = await request(app.getHttpServer())
        .put(`${url}/1`)
        .auth(authToken, { type: 'bearer' })
        .send({
          ...update,
          ingredients: [{ ingredientId: 2, amount: 750, unit: 'g' }],
          instructions: ['Alles in één pot.'],
          tagIds: [],
        });

      expect(response.statusCode).toBe(200);
      expect(response.body.instructions).toEqual(['Alles in één pot.']);
      expect(response.body.ingredients).toEqual([
        { id: 2, name: 'Gehakt', amount: 750, unit: 'g' },
      ]);
      expect(response.body.tags).toEqual([]);
    });

    it('should 404 when updating a recipe that does not exist', async () => {
      const response = await request(app.getHttpServer())
        .put(`${url}/123`)
        .auth(authToken, { type: 'bearer' })
        .send(update);

      expect(response.statusCode).toBe(404);
      expect(response.body.message).toBe('No recipe with this id exists');
    });

    it('should 400 with invalid data', async () => {
      const response = await request(app.getHttpServer())
        .put(`${url}/1`)
        .auth(authToken, { type: 'bearer' })
        .send({ ...update, name: '' });

      expect(response.statusCode).toBe(400);
      expect(response.body.details.body).toHaveProperty('name');
    });

    testAuthHeader(() =>
      request(app.getHttpServer()).put(`${url}/1`).send(update),
    );
  });

  describe('DELETE /api/recipes/:id', () => {
    it('should 204 and remove the recipe and its image', async () => {
      const response = await request(app.getHttpServer())
        .delete(`${url}/2`)
        .auth(authToken, { type: 'bearer' });

      expect(response.statusCode).toBe(204);
      expect(storageMock.remove).toHaveBeenCalledWith('recipes/soep.jpg');

      const deleted = await request(app.getHttpServer())
        .get(`${url}/2`)
        .auth(authToken, { type: 'bearer' });
      expect(deleted.statusCode).toBe(404);
    });

    it('should 204 for a recipe without image without touching the storage', async () => {
      const response = await request(app.getHttpServer())
        .delete(`${url}/1`)
        .auth(authToken, { type: 'bearer' });

      expect(response.statusCode).toBe(204);
      expect(storageMock.remove).not.toHaveBeenCalled();
    });

    it('should 404 when deleting a recipe that does not exist', async () => {
      const response = await request(app.getHttpServer())
        .delete(`${url}/123`)
        .auth(authToken, { type: 'bearer' });

      expect(response.statusCode).toBe(404);
    });

    testAuthHeader(() => request(app.getHttpServer()).delete(`${url}/1`));
  });

  describe('GET /api/recipes/:id/image', () => {
    it('should 200 and return the image without being signed in', async () => {
      const response = await request(app.getHttpServer()).get(`${url}/2/image`);

      expect(response.statusCode).toBe(200);
      expect(response.headers['content-type']).toBe('image/jpeg');
      expect(response.body).toEqual(Buffer.from('foto'));
      expect(storageMock.download).toHaveBeenCalledWith('recipes/soep.jpg');
    });

    it('should 404 when the recipe has no image', async () => {
      const response = await request(app.getHttpServer()).get(`${url}/1/image`);

      expect(response.statusCode).toBe(404);
      expect(response.body.message).toBe('This recipe has no image');
      expect(storageMock.download).not.toHaveBeenCalled();
    });

    it('should 404 for a recipe that does not exist', async () => {
      const response = await request(app.getHttpServer()).get(
        `${url}/123/image`,
      );

      expect(response.statusCode).toBe(404);
    });

    it('should 400 with an invalid id', async () => {
      const response = await request(app.getHttpServer()).get(
        `${url}/abc/image`,
      );

      expect(response.statusCode).toBe(400);
    });
  });

  describe('PUT /api/recipes/:id/image', () => {
    it('should 200, store the image and return its URL', async () => {
      const response = await request(app.getHttpServer())
        .put(`${url}/1/image`)
        .auth(authToken, { type: 'bearer' })
        .attach('image', PNG, 'pasta.png');

      expect(response.statusCode).toBe(200);
      expect(response.body.imageUrl).toBe(
        'http://localhost:3000/api/recipes/1/image?v=pasta.png',
      );
      expect(storageMock.upload).toHaveBeenCalledTimes(1);
      expect(storageMock.remove).not.toHaveBeenCalled();
    });

    it('should 200 and remove the old image when replacing it', async () => {
      const response = await request(app.getHttpServer())
        .put(`${url}/2/image`)
        .auth(authToken, { type: 'bearer' })
        .attach('image', PNG, 'nieuw.png');

      expect(response.statusCode).toBe(200);
      expect(response.body.imageUrl).toBe(
        'http://localhost:3000/api/recipes/2/image?v=nieuw.png',
      );
      expect(storageMock.remove).toHaveBeenCalledWith('recipes/soep.jpg');
    });

    it('should still 200 when the old image cannot be removed', async () => {
      storageMock.remove.mockRejectedValueOnce(new Error('storage down'));

      const response = await request(app.getHttpServer())
        .put(`${url}/2/image`)
        .auth(authToken, { type: 'bearer' })
        .attach('image', PNG, 'nieuw.png');

      expect(response.statusCode).toBe(200);
    });

    it('should 400 when the file is not an image', async () => {
      const response = await request(app.getHttpServer())
        .put(`${url}/1/image`)
        .auth(authToken, { type: 'bearer' })
        .attach('image', Buffer.from('geen foto'), 'foto.png');

      expect(response.statusCode).toBe(400);
      expect(storageMock.upload).not.toHaveBeenCalled();
    });

    it('should 400 when no file is sent', async () => {
      const response = await request(app.getHttpServer())
        .put(`${url}/1/image`)
        .auth(authToken, { type: 'bearer' });

      expect(response.statusCode).toBe(400);
    });

    it('should 404 for a recipe that does not exist', async () => {
      const response = await request(app.getHttpServer())
        .put(`${url}/123/image`)
        .auth(authToken, { type: 'bearer' })
        .attach('image', PNG, 'pasta.png');

      expect(response.statusCode).toBe(404);
      expect(storageMock.upload).not.toHaveBeenCalled();
    });

    testAuthHeader(() => request(app.getHttpServer()).put(`${url}/1/image`));
  });

  describe('DELETE /api/recipes/:id/image', () => {
    it('should 204 and remove the image', async () => {
      const response = await request(app.getHttpServer())
        .delete(`${url}/2/image`)
        .auth(authToken, { type: 'bearer' });

      expect(response.statusCode).toBe(204);
      expect(storageMock.remove).toHaveBeenCalledWith('recipes/soep.jpg');

      const recipe = await request(app.getHttpServer())
        .get(`${url}/2`)
        .auth(authToken, { type: 'bearer' });
      expect(recipe.body.imageUrl).toBeNull();
    });

    it('should 404 when the recipe has no image', async () => {
      const response = await request(app.getHttpServer())
        .delete(`${url}/1/image`)
        .auth(authToken, { type: 'bearer' });

      expect(response.statusCode).toBe(404);
      expect(response.body.message).toBe('This recipe has no image');
    });

    testAuthHeader(() => request(app.getHttpServer()).delete(`${url}/2/image`));
  });
});
