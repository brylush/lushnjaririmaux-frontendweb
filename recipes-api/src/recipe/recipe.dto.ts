import { IsInt, IsNotEmpty, IsString, MaxLength, Min } from 'class-validator';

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
}

export class UpdateRecipeRequestDto extends CreateRecipeRequestDto {}

export class RecipeResponseDto extends CreateRecipeRequestDto {
  id: number;
  imageUrl: string | null;
}

export class RecipeListResponseDto {
  items: RecipeResponseDto[];
}
