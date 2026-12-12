import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Put,
} from '@nestjs/common';
import { RecipeService } from './recipe.service';
import {
  CreateRecipeRequestDto,
  RecipeListResponseDto,
  RecipeResponseDto,
  UpdateRecipeRequestDto,
} from './recipe.dto';

@Controller('recipes')
export class RecipeController {
  constructor(private readonly recipeService: RecipeService) {}

  @Get()
  async getAllRecipes(): Promise<RecipeListResponseDto> {
    return this.recipeService.getAll();
  }

  @Get(':id')
  async getRecipeById(@Param('id') id: string): Promise<RecipeResponseDto> {
    return this.recipeService.getById(Number(id));
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async createRecipe(
    @Body() createRecipeDto: CreateRecipeRequestDto,
  ): Promise<RecipeResponseDto> {
    return this.recipeService.create(createRecipeDto);
  }

  @Put(':id')
  async updateRecipe(
    @Param('id') id: string,
    @Body() updateRecipeDto: UpdateRecipeRequestDto,
  ): Promise<RecipeResponseDto> {
    return this.recipeService.updateById(Number(id), updateRecipeDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async deleteRecipe(@Param('id') id: string): Promise<void> {
    await this.recipeService.deleteById(Number(id));
  }
}
