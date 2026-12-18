import { ApiProperty } from '@nestjs/swagger';
import { ArrayUnique } from 'class-validator';
import { IsNested, IsNumber, IsString } from 'nestjs-swagger-dto';

export class MealPlanRecipeRequestDto {
  @IsNumber({ name: 'recipeId', type: 'integer', min: 1, example: 1 })
  recipeId: number;

  @IsNumber({
    name: 'day',
    type: 'integer',
    min: 1,
    max: 7,
    example: 1,
    description: '1 = Monday ... 7 = Sunday',
  })
  day: number;

  @IsNumber({
    name: 'servings',
    type: 'integer',
    min: 1,
    max: 100,
    example: 2,
    description: 'Number of people this recipe is cooked for',
  })
  servings: number;
}

export class CreateMealPlanRequestDto {
  // blijft een string 'YYYY-MM-DD', zoals de databank hem teruggeeft
  @IsString({
    name: 'weekStart',
    isDate: { format: 'date' },
    example: '2026-12-14',
    description: 'First day (Monday) of the week',
  })
  weekStart: string;

  @ArrayUnique(
    (item: MealPlanRecipeRequestDto | null) => `${item?.day}-${item?.recipeId}`,
    { message: 'each recipe can only be planned once per day' },
  )
  @IsNested({
    name: 'recipes',
    type: MealPlanRecipeRequestDto,
    isArray: true,
  })
  recipes: MealPlanRecipeRequestDto[];
}

export class UpdateMealPlanRequestDto extends CreateMealPlanRequestDto {}

export class MealPlanRecipeSummaryDto {
  @ApiProperty({ example: 1 })
  id: number;

  @ApiProperty({ example: 'Spaghetti bolognese' })
  name: string;

  @ApiProperty({
    example: 4,
    description: 'Servings the recipe is written for',
  })
  servings: number;
}

export class MealPlanRecipeResponseDto {
  @ApiProperty({ example: 1, description: '1 = Monday ... 7 = Sunday' })
  day: number;

  @ApiProperty({ example: 2, description: 'Planned servings' })
  servings: number;

  @ApiProperty({ type: () => MealPlanRecipeSummaryDto })
  recipe: MealPlanRecipeSummaryDto;
}

export class MealPlanResponseDto {
  @ApiProperty({ example: 1 })
  id: number;

  @ApiProperty({ example: 1, description: 'ID of the owner' })
  userId: number;

  @ApiProperty({ example: '2026-12-14' })
  weekStart: string;

  @ApiProperty({ type: () => [MealPlanRecipeResponseDto] })
  recipes: MealPlanRecipeResponseDto[];
}

export class MealPlanListResponseDto {
  @ApiProperty({ type: () => [MealPlanResponseDto] })
  items: MealPlanResponseDto[];
}
