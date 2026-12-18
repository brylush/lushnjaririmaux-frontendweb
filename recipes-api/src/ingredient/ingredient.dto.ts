import { ApiProperty } from '@nestjs/swagger';
import { IsString } from 'nestjs-swagger-dto';

export class CreateIngredientRequestDto {
  // canBeEmpty: zonder deze optie aanvaardt IsString ook een lege string
  @IsString({
    name: 'name',
    canBeEmpty: false,
    maxLength: 255,
    example: 'Spaghetti',
  })
  name: string;
}

export class UpdateIngredientRequestDto extends CreateIngredientRequestDto {}

export class IngredientResponseDto {
  @ApiProperty({ example: 1, description: 'ID of the ingredient' })
  id: number;

  @ApiProperty({
    example: 'Spaghetti',
    description: 'Unique name of the ingredient',
  })
  name: string;
}

export class IngredientListResponseDto {
  @ApiProperty({ type: () => [IngredientResponseDto] })
  items: IngredientResponseDto[];
}
