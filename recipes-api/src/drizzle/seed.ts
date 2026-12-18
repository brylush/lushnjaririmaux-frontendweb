import { drizzle } from 'drizzle-orm/mysql2';
import * as mysql from 'mysql2/promise';
import * as schema from './schema';
import * as argon2 from 'argon2';
import { Role } from '../types/auth';

const connection = mysql.createPool({
  uri: process.env.DATABASE_URL,
  connectionLimit: 5,
});

const db = drizzle(connection, {
  schema,
  mode: 'default',
});

async function resetDatabase() {
  console.log('🗑️ Resetting database...');

  // eerst de tussentabellen, anders blokkeren de foreign keys
  await db.delete(schema.mealPlanRecipes);
  await db.delete(schema.mealPlans);
  await db.delete(schema.recipeTags);
  await db.delete(schema.recipeIngredients);
  await db.delete(schema.tags);
  await db.delete(schema.ingredients);
  await db.delete(schema.recipes);
  await db.delete(schema.users);

  console.log('✅ Database reset completed\n');
}

async function seedRecipes() {
  console.log('🍝 Seeding recipes...');

  await db.insert(schema.recipes).values([
    {
      id: 1,
      name: 'Spaghetti bolognese',
      description: 'Klassieke pasta met tomatensaus en gehakt.',
      servings: 4,
      instructions: [
        'Snipper de ui en bak hem glazig in een scheutje olijfolie.',
        'Voeg het gehakt toe en bak het rul.',
        'Giet de tomatensaus erbij en laat 20 minuten zachtjes pruttelen.',
        'Kook ondertussen de spaghetti al dente en serveer met de saus.',
      ],
    },
    {
      id: 2,
      name: 'Kip curry',
      description: 'Romige curry met kip en rijst.',
      servings: 2,
      instructions: [
        'Kook de rijst volgens de verpakking.',
        'Snijd de kipfilet in blokjes en bak hem goudbruin.',
        'Voeg de ui en de kokosmelk toe en laat 10 minuten sudderen.',
        'Serveer de curry met de rijst.',
      ],
    },
    {
      id: 3,
      name: 'Groentesoep',
      description: 'Verse soep met seizoensgroenten.',
      servings: 6,
      instructions: [
        'Snijd de ui en de wortels in stukjes.',
        'Stoof de groenten 5 minuten in een grote pot.',
        'Giet de groentebouillon erbij en laat 25 minuten koken.',
        'Mix de soep glad en breng op smaak.',
      ],
    },
  ]);

  console.log('✅ Recipes seeded successfully\n');
}

async function seedIngredients() {
  console.log('🥕 Seeding ingredients...');

  await db.insert(schema.ingredients).values([
    { id: 1, name: 'Spaghetti' },
    { id: 2, name: 'Gehakt' },
    { id: 3, name: 'Tomatensaus' },
    { id: 4, name: 'Ui' },
    { id: 5, name: 'Kipfilet' },
    { id: 6, name: 'Rijst' },
    { id: 7, name: 'Kokosmelk' },
    { id: 8, name: 'Wortel' },
    { id: 9, name: 'Groentebouillon' },
  ]);

  console.log('✅ Ingredients seeded successfully\n');
}

async function seedTags() {
  console.log('🏷️ Seeding tags...');

  await db.insert(schema.tags).values([
    { id: 1, name: 'pasta' },
    { id: 2, name: 'vegetarisch' },
    { id: 3, name: 'snel' },
    { id: 4, name: 'soep' },
  ]);

  console.log('✅ Tags seeded successfully\n');
}

async function seedRecipeIngredients() {
  console.log('🥄 Seeding recipe ingredients...');

  await db.insert(schema.recipeIngredients).values([
    // Spaghetti bolognese
    { recipeId: 1, ingredientId: 1, amount: 400, unit: 'g' },
    { recipeId: 1, ingredientId: 2, amount: 500, unit: 'g' },
    { recipeId: 1, ingredientId: 3, amount: 500, unit: 'ml' },
    { recipeId: 1, ingredientId: 4, amount: 1, unit: 'stuk' },
    // Kip curry
    { recipeId: 2, ingredientId: 5, amount: 300, unit: 'g' },
    { recipeId: 2, ingredientId: 6, amount: 150, unit: 'g' },
    { recipeId: 2, ingredientId: 7, amount: 400, unit: 'ml' },
    { recipeId: 2, ingredientId: 4, amount: 1, unit: 'stuk' },
    // Groentesoep
    { recipeId: 3, ingredientId: 8, amount: 300, unit: 'g' },
    { recipeId: 3, ingredientId: 4, amount: 2, unit: 'stuk' },
    { recipeId: 3, ingredientId: 9, amount: 1500, unit: 'ml' },
  ]);

  console.log('✅ Recipe ingredients seeded successfully\n');
}

async function seedRecipeTags() {
  console.log('🔖 Seeding recipe tags...');

  await db.insert(schema.recipeTags).values([
    { recipeId: 1, tagId: 1 },
    { recipeId: 2, tagId: 3 },
    { recipeId: 3, tagId: 2 },
    { recipeId: 3, tagId: 4 },
  ]);

  console.log('✅ Recipe tags seeded successfully\n');
}

async function seedMealPlans() {
  console.log('📅 Seeding meal plans...');

  await db.insert(schema.mealPlans).values([
    { id: 1, userId: 2, weekStart: '2026-12-14' },
    { id: 2, userId: 3, weekStart: '2026-12-14' },
  ]);

  await db.insert(schema.mealPlanRecipes).values([
    // Jonas: bolognese voor 2 en curry voor 4 -> ui wordt opgeteld
    { mealPlanId: 1, recipeId: 1, day: 1, servings: 2 },
    { mealPlanId: 1, recipeId: 2, day: 3, servings: 4 },
    { mealPlanId: 1, recipeId: 3, day: 5, servings: 3 },
    // Emma
    { mealPlanId: 2, recipeId: 3, day: 2, servings: 6 },
  ]);

  console.log('✅ Meal plans seeded successfully\n');
}

async function main() {
  console.log('🌱 Starting database seeding...\n');

  await resetDatabase();
  await seedUsers();
  await seedRecipes();
  await seedIngredients();
  await seedTags();
  await seedRecipeIngredients();
  await seedRecipeTags();
  await seedMealPlans();

  console.log('🎉 Database seeding completed successfully!');
}

async function hashPassword(password: string): Promise<string> {
  return argon2.hash(password, {
    type: argon2.argon2id,
    hashLength: 32,
    timeCost: 2,
    memoryCost: 2 ** 16,
  });
}

async function seedUsers() {
  console.log('Seeding users');

  await db.insert(schema.users).values([
    {
      id: 1,
      name: 'Sofie Willems',
      email: 'sofie.willems@example.com',
      passwordHash: await hashPassword('12345678'),
      roles: [Role.ADMIN, Role.USER],
    },
    {
      id: 2,
      name: 'Jonas Peeters',
      email: 'jonas.peeters@example.com',
      passwordHash: await hashPassword('12345678'),
      roles: [Role.USER],
    },
    {
      id: 3,
      name: 'Emma Claes',
      email: 'emma.claes@example.com',
      passwordHash: await hashPassword('12345678'),
      roles: [Role.USER],
    },
  ]);

  console.log('Seeding done');
}

main()
  .then(async () => {
    await connection.end();
  })
  .catch(async (e) => {
    console.error(e);
    await connection.end();
    process.exit(1);
  });
