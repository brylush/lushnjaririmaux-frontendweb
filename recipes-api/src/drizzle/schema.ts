import { int, mysqlTable, text, varchar } from 'drizzle-orm/mysql-core';

export const recipes = mysqlTable('recipes', {
  id: int('id', { unsigned: true }).primaryKey().autoincrement(),
  name: varchar('name', { length: 255 }).notNull(),
  description: text('description').notNull(),
  servings: int('servings', { unsigned: true }).notNull(),
});
