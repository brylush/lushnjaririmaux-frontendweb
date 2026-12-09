import { Injectable, NotFoundException } from '@nestjs/common';
import { RECIPES } from '../data/mock_data';
import {
  CreateRecipeRequestDto,
  RecipeListResponseDto,
  RecipeResponseDto,
  UpdateRecipeRequestDto,
} from './recipe.dto';

@Injectable()
export class RecipeService {
  getAll(): RecipeListResponseDto {
    return { items: RECIPES };
  }

  getById(id: number): RecipeResponseDto {
    const recipe = RECIPES.find((item) => item.id === id);

    if (!recipe) {
      throw new NotFoundException('No recipe with this id exists');
    }

    return recipe;
  }

  create({
    name,
    description,
    servings,
  }: CreateRecipeRequestDto): RecipeResponseDto {
    const newRecipe = {
      id: Math.max(0, ...RECIPES.map((item) => item.id)) + 1,
      name,
      description,
      servings,
    };
    RECIPES.push(newRecipe);
    return newRecipe;
  }

  updateById(
    id: number,
    { name, description, servings }: UpdateRecipeRequestDto,
  ): RecipeResponseDto {
    const recipe = this.getById(id);
    recipe.name = name;
    recipe.description = description;
    recipe.servings = servings;
    return recipe;
  }

  deleteById(id: number): void {
    const index = RECIPES.findIndex((item) => item.id === id);
    if (index >= 0) {
      RECIPES.splice(index, 1);
    }
  }
}
