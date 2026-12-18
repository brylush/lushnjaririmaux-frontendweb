import { ApiProperty } from '@nestjs/swagger';
import { Expose } from 'class-transformer';
import { IsString } from 'nestjs-swagger-dto';
import { CreateUser, User } from '../types/user';

export class PublicUserResponseDto implements Omit<
  User,
  'passwordHash' | 'roles'
> {
  @ApiProperty({ example: 2 })
  @Expose()
  id: number;

  @ApiProperty({ example: 'Jonas Peeters' })
  @Expose()
  name: string;

  @ApiProperty({ example: 'jonas.peeters@example.com' })
  @Expose()
  email: string;
}

export class UserListResponseDto {
  @ApiProperty({ type: () => [PublicUserResponseDto] })
  items: PublicUserResponseDto[];
}

export class UpdateUserRequestDto implements Pick<
  CreateUser,
  'name' | 'email'
> {
  @IsString({
    name: 'name',
    minLength: 2,
    maxLength: 255,
    example: 'Jonas Peeters',
  })
  name: string;

  @IsString({
    name: 'email',
    isEmail: true,
    example: 'jonas.peeters@example.com',
  })
  email: string;
}

export class RegisterUserRequestDto extends UpdateUserRequestDto {
  @IsString({
    name: 'password',
    minLength: 8,
    maxLength: 128,
    example: '12345678',
  })
  password: string;
}
