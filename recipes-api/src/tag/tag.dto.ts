import { ApiProperty } from '@nestjs/swagger';
import { IsString } from 'nestjs-swagger-dto';

export class CreateTagRequestDto {
  // canBeEmpty: zonder deze optie aanvaardt IsString ook een lege string
  @IsString({
    name: 'name',
    canBeEmpty: false,
    maxLength: 50,
    example: 'pasta',
  })
  name: string;
}

export class UpdateTagRequestDto extends CreateTagRequestDto {}

export class TagResponseDto {
  @ApiProperty({ example: 1, description: 'ID of the tag' })
  id: number;

  @ApiProperty({ example: 'pasta', description: 'Unique name of the tag' })
  name: string;
}

export class TagListResponseDto {
  @ApiProperty({ type: () => [TagResponseDto] })
  items: TagResponseDto[];
}
