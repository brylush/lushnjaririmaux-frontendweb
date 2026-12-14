import { Expose } from 'class-transformer';
import { User } from '../types/user';

export class PublicUserResponseDto implements Omit<
  User,
  'passwordHash' | 'roles'
> {
  @Expose()
  id: number;

  @Expose()
  name: string;

  @Expose()
  email: string;
}

export class UserListResponseDto {
  items: PublicUserResponseDto[];
}