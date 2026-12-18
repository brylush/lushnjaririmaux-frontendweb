import { relations, sql } from 'drizzle-orm';
import {
  date,
  int,
  mysqlTable,
  primaryKey,
  text,
  varchar,
  json,
} from 'drizzle-orm/mysql-core';

export const users = mysqlTable('users', {
  id: int('id', { unsigned: true }).primaryKey().autoincrement(),
  name: varchar('name', { length: 255 }).notNull(),
  email: varchar('email', { length: 255 })
    .notNull()
    .unique('idx_user_email_unique'),
  passwordHash: varchar('password_hash', { length: 255 }).notNull(),
  roles: json('roles').notNull(),
});

export const recipes = mysqlTable('recipes', {
  id: int('id', { unsigned: true }).primaryKey().autoincrement(),
  name: varchar('name', { length: 255 }).notNull(),
  description: text('description').notNull(),
  servings: int('servings', { unsigned: true }).notNull(),
  // bereiding: de stappen in volgorde; JSON-array omdat de stappen enkel samen met het recept zin hebben
  // MySQL laat voor JSON enkel een expressie als default toe: bestaande recepten krijgen []
  instructions: json('instructions')
    .$type<string[]>()
    .notNull()
    .default(sql`(json_array())`),
  // sleutel van de foto in de opslag (niet de volledige URL: die hangt af van de omgeving)
  imageKey: varchar('image_key', { length: 255 }),
});

export const ingredients = mysqlTable('ingredients', {
  id: int('id', { unsigned: true }).primaryKey().autoincrement(),
  name: varchar('name', { length: 255 })
    .notNull()
    .unique('idx_ingredient_name_unique'),
});

export const tags = mysqlTable('tags', {
  id: int('id', { unsigned: true }).primaryKey().autoincrement(),
  name: varchar('name', { length: 50 }).notNull().unique('idx_tag_name_unique'),
});

export const recipeIngredients = mysqlTable(
  'recipe_ingredients',
  {
    recipeId: int('recipe_id', { unsigned: true })
      .references(() => recipes.id, { onDelete: 'cascade' })
      .notNull(),
    // no action: een ingrediënt dat nog in een recept zit, kan je niet verwijderen
    ingredientId: int('ingredient_id', { unsigned: true })
      .references(() => ingredients.id, { onDelete: 'no action' })
      .notNull(),
    amount: int('amount', { unsigned: true }).notNull(),
    unit: varchar('unit', { length: 10 }).notNull(),
  },
  (table) => [primaryKey({ columns: [table.recipeId, table.ingredientId] })],
);

export const recipeTags = mysqlTable(
  'recipe_tags',
  {
    recipeId: int('recipe_id', { unsigned: true })
      .references(() => recipes.id, { onDelete: 'cascade' })
      .notNull(),
    tagId: int('tag_id', { unsigned: true })
      .references(() => tags.id, { onDelete: 'cascade' })
      .notNull(),
  },
  (table) => [primaryKey({ columns: [table.recipeId, table.tagId] })],
);

// een weekplanning hoort bij één gebruiker
export const mealPlans = mysqlTable('meal_plans', {
  id: int('id', { unsigned: true }).primaryKey().autoincrement(),
  userId: int('user_id', { unsigned: true })
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  // maandag van de week; mode string: 'YYYY-MM-DD' zonder tijdzoneproblemen
  weekStart: date('week_start', { mode: 'string' }).notNull(),
});

// veel-op-veel tussen weekplanning en recept: welk recept op welke dag, voor hoeveel personen
export const mealPlanRecipes = mysqlTable(
  'meal_plan_recipes',
  {
    mealPlanId: int('meal_plan_id', { unsigned: true })
      .references(() => mealPlans.id, { onDelete: 'cascade' })
      .notNull(),
    // cascade: een verwijderd recept verdwijnt ook uit de planningen
    recipeId: int('recipe_id', { unsigned: true })
      .references(() => recipes.id, { onDelete: 'cascade' })
      .notNull(),
    day: int('day', { unsigned: true }).notNull(), // 1 = maandag ... 7 = zondag
    servings: int('servings', { unsigned: true }).notNull(),
  },
  (table) => [
    primaryKey({ columns: [table.mealPlanId, table.day, table.recipeId] }),
  ],
);

export const recipesRelations = relations(recipes, ({ many }) => ({
  ingredients: many(recipeIngredients),
  tags: many(recipeTags),
}));

export const recipeIngredientsRelations = relations(
  recipeIngredients,
  ({ one }) => ({
    recipe: one(recipes, {
      fields: [recipeIngredients.recipeId],
      references: [recipes.id],
    }),
    ingredient: one(ingredients, {
      fields: [recipeIngredients.ingredientId],
      references: [ingredients.id],
    }),
  }),
);

export const recipeTagsRelations = relations(recipeTags, ({ one }) => ({
  recipe: one(recipes, {
    fields: [recipeTags.recipeId],
    references: [recipes.id],
  }),
  tag: one(tags, {
    fields: [recipeTags.tagId],
    references: [tags.id],
  }),
}));

export const mealPlansRelations = relations(mealPlans, ({ many }) => ({
  recipes: many(mealPlanRecipes),
}));

export const mealPlanRecipesRelations = relations(
  mealPlanRecipes,
  ({ one }) => ({
    mealPlan: one(mealPlans, {
      fields: [mealPlanRecipes.mealPlanId],
      references: [mealPlans.id],
    }),
    recipe: one(recipes, {
      fields: [mealPlanRecipes.recipeId],
      references: [recipes.id],
    }),
  }),
);
