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
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { IngredientService } from './ingredient.service';
import {
  CreateIngredientRequestDto,
  IngredientListResponseDto,
  IngredientResponseDto,
  UpdateIngredientRequestDto,
} from './ingredient.dto';

@ApiTags('Ingredients')
@ApiBearerAuth()
@ApiUnauthorizedResponse({
  description: 'Unauthorized - you need to be signed in',
})
@Controller('ingredients')
export class IngredientController {
  constructor(private readonly ingredientService: IngredientService) {}

  @ApiOkResponse({
    description: 'Get all ingredients',
    type: IngredientListResponseDto,
  })
  @Get()
  async getAllIngredients(): Promise<IngredientListResponseDto> {
    return this.ingredientService.getAll();
  }

  @ApiOkResponse({
    description: 'Get ingredient by ID',
    type: IngredientResponseDto,
  })
  @ApiBadRequestResponse({ description: 'Invalid id' })
  @ApiNotFoundResponse({ description: 'Ingredient not found' })
  @Get(':id')
  async getIngredientById(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<IngredientResponseDto> {
    return this.ingredientService.getById(id);
  }

  @ApiCreatedResponse({
    description: 'Create ingredient',
    type: IngredientResponseDto,
  })
  @ApiBadRequestResponse({ description: 'Invalid input data' })
  @ApiConflictResponse({ description: 'Ingredient name already exists' })
  @Post()
  @HttpCode(HttpStatus.CREATED)
  async createIngredient(
    @Body() createIngredientDto: CreateIngredientRequestDto,
  ): Promise<IngredientResponseDto> {
    return this.ingredientService.create(createIngredientDto);
  }

  @ApiOkResponse({
    description: 'Update ingredient',
    type: IngredientResponseDto,
  })
  @ApiBadRequestResponse({ description: 'Invalid input data' })
  @ApiNotFoundResponse({ description: 'Ingredient not found' })
  @ApiConflictResponse({ description: 'Ingredient name already exists' })
  @Put(':id')
  async updateIngredient(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateIngredientDto: UpdateIngredientRequestDto,
  ): Promise<IngredientResponseDto> {
    return this.ingredientService.updateById(id, updateIngredientDto);
  }

  @ApiNoContentResponse({ description: 'Delete ingredient' })
  @ApiBadRequestResponse({ description: 'Invalid id' })
  @ApiNotFoundResponse({ description: 'Ingredient not found' })
  @ApiConflictResponse({ description: 'Ingredient is still used in a recipe' })
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async deleteIngredient(@Param('id', ParseIntPipe) id: number): Promise<void> {
    await this.ingredientService.deleteById(id);
  }
}
