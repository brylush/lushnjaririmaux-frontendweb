import { Injectable, NotFoundException } from '@nestjs/common';
import { RECIPES } from '../data/mock_data';
import {
  CreateRecipeRequestDto,
  RecipeListResponseDto,
  RecipeResponseDto,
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
}
