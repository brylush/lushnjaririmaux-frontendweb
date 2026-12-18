import { IsNotEmpty, IsString, MaxLength } from 'class-validator';

export class CreateTagRequestDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  name: string;
}

export class UpdateTagRequestDto extends CreateTagRequestDto {}

export class TagResponseDto extends CreateTagRequestDto {
  id: number;
}

export class TagListResponseDto {
  items: TagResponseDto[];
}
