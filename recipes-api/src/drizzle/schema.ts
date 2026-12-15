import { relations } from 'drizzle-orm';
import {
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
