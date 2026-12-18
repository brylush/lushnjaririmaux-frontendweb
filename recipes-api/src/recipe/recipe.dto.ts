import { Type } from 'class-transformer';
import {
  ArrayUnique,
  IsArray,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';
import { IngredientResponseDto } from '../ingredient/ingredient.dto';
import type { Unit } from '../shopping_list/units';
import { TagResponseDto } from '../tag/tag.dto';

// enkel eenheden die de boodschappenlijst kan omrekenen
const UNITS: Unit[] = ['g', 'kg', 'ml', 'l', 'stuk'];
const MAX_AMOUNT = 1_000_000;

export class RecipeIngredientRequestDto {
  @IsInt()
  @Min(1)
  ingredientId: number;

  @IsInt()
  @Min(1)
  @Max(MAX_AMOUNT)
  amount: number;

  @IsIn(UNITS)
  unit: Unit;
}

export class CreateRecipeRequestDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  name: string;

  @IsString()
  @IsNotEmpty()
  description: string;

  @IsInt()
  @Min(1)
  servings: number;

  // weggelaten bij PUT = ongewijzigd, lege array = alles verwijderen (geldt ook voor tagIds)
  @IsOptional()
  @IsArray()
  @ArrayUnique(
    (item: RecipeIngredientRequestDto | null) => item?.ingredientId,
    { message: 'each ingredient can only be used once in a recipe' },
  )
  @ValidateNested({ each: true })
  @Type(() => RecipeIngredientRequestDto)
  ingredients?: RecipeIngredientRequestDto[];

  @IsOptional()
  @IsArray()
  @ArrayUnique()
  @IsInt({ each: true })
  @Min(1, { each: true })
  tagIds?: number[];
}

export class UpdateRecipeRequestDto extends CreateRecipeRequestDto {}

export class RecipeIngredientResponseDto extends IngredientResponseDto {
  amount: number;
  unit: string;
}

// in de lijst: zonder ingrediënten, die horen bij de details
export class RecipeListItemResponseDto {
  id: number;
  name: string;
  description: string;
  servings: number;
  imageUrl: string | null;
  tags: TagResponseDto[];
}

export class RecipeResponseDto extends RecipeListItemResponseDto {
  ingredients: RecipeIngredientResponseDto[];
}

export class RecipeListResponseDto {
  items: RecipeListItemResponseDto[];
}
