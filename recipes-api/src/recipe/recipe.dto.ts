export class RecipeResponseDto {
  id: number;
  name: string;
  description: string;
  servings: number;
}

export class RecipeListResponseDto {
  items: RecipeResponseDto[];
}
