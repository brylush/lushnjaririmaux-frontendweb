import { ApiProperty } from '@nestjs/swagger';
import { IsString } from 'nestjs-swagger-dto';

export class LoginRequestDto {
  @IsString({
    name: 'email',
    isEmail: true,
    example: 'jonas.peeters@example.com',
  })
  email: string;

  @IsString({ name: 'password', canBeEmpty: false, example: '12345678' })
  password: string;
}

export class LoginResponseDto {
  @ApiProperty({ description: 'JWT to send as Bearer token' })
  token: string;
}
