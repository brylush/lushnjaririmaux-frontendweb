export interface JwtPayload {
  sub: number;
  email: string;
  roles: string[];
}

export enum Role {
  USER = 'user',
  ADMIN = 'admin',
}

export interface Session {
  id: number;
  email: string;
  roles: string[];
}
