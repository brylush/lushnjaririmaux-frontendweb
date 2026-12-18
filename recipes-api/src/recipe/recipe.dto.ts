import { ApiProperty } from '@nestjs/swagger';
import { ArrayUnique } from 'class-validator';
import { IsEnum, IsNested, IsNumber, IsString } from 'nestjs-swagger-dto';
import { IngredientResponseDto } from '../ingredient/ingredient.dto';
import type { Unit } from '../shopping_list/units';
import { TagResponseDto } from '../tag/tag.dto';

// enkel eenheden die de boodschappenlijst kan omrekenen
const UNITS: Unit[] = ['g', 'kg', 'ml', 'l', 'stuk'];
const MAX_AMOUNT = 1_000_000;
const MAX_STEP_LENGTH = 1000;

export class RecipeIngredientRequestDto {
  @IsNumber({ name: 'ingredientId', type: 'integer', min: 1, example: 1 })
  ingredientId: number;

  @IsNumber({
    name: 'amount',
    type: 'integer',
    min: 1,
    max: MAX_AMOUNT,
    example: 400,
  })
  amount: number;

  @IsEnum({ name: 'unit', enum: { Unit: UNITS }, example: 'g' })
  unit: Unit;
}

export class CreateRecipeRequestDto {
  // canBeEmpty: zonder deze optie aanvaardt IsString ook een lege string
  @IsString({
    name: 'name',
    canBeEmpty: false,
    maxLength: 255,
    example: 'Spaghetti bolognese',
  })
  name: string;

  @IsString({
    name: 'description',
    canBeEmpty: false,
    example: 'Klassieke pasta met tomatensaus en gehakt.',
  })
  description: string;

  @IsNumber({ name: 'servings', type: 'integer', min: 1, example: 4 })
  servings: number;

  // weggelaten bij PUT = ongewijzigd, lege array = alles verwijderen (geldt ook voor tagIds)
  @ArrayUnique(
    (item: RecipeIngredientRequestDto | null) => item?.ingredientId,
    { message: 'each ingredient can only be used once in a recipe' },
  )
  @IsNested({
    name: 'ingredients',
    type: RecipeIngredientRequestDto,
    isArray: true,
    optional: true,
    description: 'Omit on update to keep the current ingredients',
  })
  ingredients?: RecipeIngredientRequestDto[];

  // stappen in volgorde; weggelaten bij PUT = ongewijzigd, zoals ingredients
  @IsString({
    name: 'instructions',
    isArray: true,
    canBeEmpty: false,
    maxLength: MAX_STEP_LENGTH,
    optional: true,
    description: 'Preparation steps in order. Omit on update to keep them',
    example: ['Snipper de ui.', 'Bak het gehakt rul.'],
  })
  instructions?: string[];

  @ArrayUnique()
  @IsNumber({
    name: 'tagIds',
    type: 'integer',
    min: 1,
    isArray: true,
    optional: true,
    description: 'Omit on update to keep the current tags',
    example: [1],
  })
  tagIds?: number[];
}

export class UpdateRecipeRequestDto extends CreateRecipeRequestDto {}

export class RecipeIngredientResponseDto extends IngredientResponseDto {
  @ApiProperty({ example: 400, description: 'Amount for all servings' })
  amount: number;

  @ApiProperty({ enum: UNITS, enumName: 'Unit', example: 'g' })
  unit: string;
}

// in de lijst: zonder ingrediënten, die horen bij de details
export class RecipeListItemResponseDto {
  @ApiProperty({ example: 1, description: 'ID of the recipe' })
  id: number;

  @ApiProperty({
    example: 'Spaghetti bolognese',
    description: 'Name of the recipe',
  })
  name: string;

  @ApiProperty({
    example: 'Klassieke pasta met tomatensaus en gehakt.',
    description: 'Description of the recipe',
  })
  description: string;

  @ApiProperty({ example: 4, description: 'Number of servings' })
  servings: number;

  @ApiProperty({
    type: 'string',
    nullable: true,
    example: 'http://localhost:9000/recipe-images/recipes/example.jpg',
    description: 'Public URL of the image, null if there is none',
  })
  imageUrl: string | null;

  @ApiProperty({ type: () => [TagResponseDto] })
  tags: TagResponseDto[];
}

export class RecipeResponseDto extends RecipeListItemResponseDto {
  @ApiProperty({
    type: [String],
    example: ['Snipper de ui.', 'Bak het gehakt rul.'],
    description: 'Preparation steps in order',
  })
  instructions: string[];

  @ApiProperty({ type: () => [RecipeIngredientResponseDto] })
  ingredients: RecipeIngredientResponseDto[];
}

export class RecipeListResponseDto {
  @ApiProperty({ type: () => [RecipeListItemResponseDto] })
  items: RecipeListItemResponseDto[];
}
