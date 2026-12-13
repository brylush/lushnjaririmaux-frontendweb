import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Post,
  Put,
} from '@nestjs/common';
import { IngredientService } from './ingredient.service';
import {
  CreateIngredientRequestDto,
  IngredientListResponseDto,
  IngredientResponseDto,
  UpdateIngredientRequestDto,
} from './ingredient.dto';

@Controller('ingredients')
export class IngredientController {
  constructor(private readonly ingredientService: IngredientService) {}

  @Get()
  async getAllIngredients(): Promise<IngredientListResponseDto> {
    return this.ingredientService.getAll();
  }

  @Get(':id')
  async getIngredientById(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<IngredientResponseDto> {
    return this.ingredientService.getById(id);
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async createIngredient(
    @Body() createIngredientDto: CreateIngredientRequestDto,
  ): Promise<IngredientResponseDto> {
    return this.ingredientService.create(createIngredientDto);
  }

  @Put(':id')
  async updateIngredient(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateIngredientDto: UpdateIngredientRequestDto,
  ): Promise<IngredientResponseDto> {
    return this.ingredientService.updateById(id, updateIngredientDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async deleteIngredient(@Param('id', ParseIntPipe) id: number): Promise<void> {
    await this.ingredientService.deleteById(id);
  }
}
