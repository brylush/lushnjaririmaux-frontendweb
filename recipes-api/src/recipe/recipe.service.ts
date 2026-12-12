import { Injectable, NotFoundException } from '@nestjs/common';
import { eq } from 'drizzle-orm';
import {
  type DatabaseProvider,
  InjectDrizzle,
} from '../drizzle/drizzle.provider';
import { recipes } from '../drizzle/schema';
import {
  CreateRecipeRequestDto,
  RecipeListResponseDto,
  RecipeResponseDto,
  UpdateRecipeRequestDto,
} from './recipe.dto';

@Injectable()
export class RecipeService {
  constructor(
    @InjectDrizzle()
    private readonly db: DatabaseProvider,
  ) {}

  async getAll(): Promise<RecipeListResponseDto> {
    const items = await this.db.query.recipes.findMany();
    return { items };
  }

  async getById(id: number): Promise<RecipeResponseDto> {
    const recipe = await this.db.query.recipes.findFirst({
      where: eq(recipes.id, id),
    });

    if (!recipe) {
      throw new NotFoundException('No recipe with this id exists');
    }

    return recipe;
  }

  async create(recipe: CreateRecipeRequestDto): Promise<RecipeResponseDto> {
    const [newRecipe] = await this.db
      .insert(recipes)
      .values(recipe)
      .$returningId();

    return this.getById(newRecipe.id);
  }

  async updateById(
    id: number,
    recipe: UpdateRecipeRequestDto,
  ): Promise<RecipeResponseDto> {
    await this.db.update(recipes).set(recipe).where(eq(recipes.id, id));

    return this.getById(id);
  }

  async deleteById(id: number): Promise<void> {
    const [result] = await this.db.delete(recipes).where(eq(recipes.id, id));

    if (result.affectedRows === 0) {
      throw new NotFoundException('No recipe with this id exists');
    }
  }
}
