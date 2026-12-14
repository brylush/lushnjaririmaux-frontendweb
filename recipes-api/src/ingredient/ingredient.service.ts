import { Injectable, NotFoundException } from '@nestjs/common';
import { eq } from 'drizzle-orm';
import {
  type DatabaseProvider,
  InjectDrizzle,
} from '../drizzle/drizzle.provider';
import { ingredients } from '../drizzle/schema';
import {
  CreateIngredientRequestDto,
  IngredientListResponseDto,
  IngredientResponseDto,
  UpdateIngredientRequestDto,
} from './ingredient.dto';

@Injectable()
export class IngredientService {
  constructor(
    @InjectDrizzle()
    private readonly db: DatabaseProvider,
  ) {}

  async getAll(): Promise<IngredientListResponseDto> {
    const items = await this.db.query.ingredients.findMany({
      orderBy: ingredients.name,
    });
    return { items };
  }

  async getById(id: number): Promise<IngredientResponseDto> {
    const ingredient = await this.db.query.ingredients.findFirst({
      where: eq(ingredients.id, id),
    });

    if (!ingredient) {
      throw new NotFoundException('No ingredient with this id exists');
    }

    return ingredient;
  }

  async create(
    ingredient: CreateIngredientRequestDto,
  ): Promise<IngredientResponseDto> {
    const [newIngredient] = await this.db
      .insert(ingredients)
      .values(ingredient)
      .$returningId();

    return this.getById(newIngredient.id);
  }

  async updateById(
    id: number,
    ingredient: UpdateIngredientRequestDto,
  ): Promise<IngredientResponseDto> {
    await this.db
      .update(ingredients)
      .set(ingredient)
      .where(eq(ingredients.id, id));

    // getById gooit 404 als het id niet bestaat
    return this.getById(id);
  }

  async deleteById(id: number): Promise<void> {
    const [result] = await this.db
      .delete(ingredients)
      .where(eq(ingredients.id, id));

    if (result.affectedRows === 0) {
      throw new NotFoundException('No ingredient with this id exists');
    }
  }
}
