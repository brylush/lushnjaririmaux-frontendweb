import { IsNotEmpty, IsString, MaxLength } from 'class-validator';

export class CreateIngredientRequestDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  name: string;
}

export class UpdateIngredientRequestDto extends CreateIngredientRequestDto {}

export class IngredientResponseDto extends CreateIngredientRequestDto {
  id: number;
}

export class IngredientListResponseDto {
  items: IngredientResponseDto[];
}
