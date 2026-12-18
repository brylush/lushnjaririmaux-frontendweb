import { createContext, useContext } from 'react';

export interface AuthUser {
  id: number;
  name: string;
  email: string;
}

export interface RegisterData {
  name: string;
  email: string;
  password: string;
}

export interface AuthContextType {
  token: string | null;
  user: AuthUser | undefined;
  error: Error | undefined;
  loading: boolean;
  isAuthed: boolean;
  roles: string[];
  ready: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  register: (data: RegisterData) => Promise<boolean>;
  logout: () => void;
}

export const JWT_TOKEN_KEY = 'jwtToken';
export const ADMIN_ROLE = 'admin';

// apart bestand: Fast Refresh wil enkel componenten in Auth.context.tsx
export const AuthContext = createContext<AuthContextType | undefined>(
  undefined,
);

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  // zonder provider luid falen i.p.v. stil een default te gebruiken
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
