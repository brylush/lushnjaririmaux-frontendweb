import { useState } from 'react';
import useSWR from 'swr';
import useSWRMutation from 'swr/mutation';
import * as api from '../../api';
import {
  AuthContext,
  JWT_TOKEN_KEY,
  type AuthUser,
  type RegisterData,
} from '.';

// de rollen staan in de JWT (2e deel = payload, base64url); enkel om de UI aan te passen, de API controleert zelf
function getRoles(token: string | null): string[] {
  if (!token) {
    return [];
  }
  try {
    const payload = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    return JSON.parse(atob(payload)).roles ?? [];
  } catch {
    return [];
  }
}

export default function AuthProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  // lazy initializer: token bewaard tussen bezoeken via localStorage
  const [token, setToken] = useState<string | null>(() =>
    localStorage.getItem(JWT_TOKEN_KEY),
  );

  // geen token = sleutel null = geen request
  const {
    data: user,
    isLoading: userLoading,
    error: userError,
  } = useSWR<AuthUser>(token ? 'users/me' : null, api.getById);

  const {
    trigger: doLogin,
    isMutating: loginLoading,
    error: loginError,
  } = useSWRMutation('sessions', api.post<
    { email: string; password: string },
    { token: string }
  >);

  // POST /api/users geeft net als aanmelden een token terug
  const {
    trigger: doRegister,
    isMutating: registerLoading,
    error: registerError,
  } = useSWRMutation('users', api.post<RegisterData, { token: string }>);

  const setSession = (newToken: string) => {
    setToken(newToken);
    localStorage.setItem(JWT_TOKEN_KEY, newToken);
  };

  const login = async (email: string, password: string): Promise<boolean> => {
    try {
      const { token: newToken } = await doLogin({ email, password });
      setSession(newToken);
      return true;
    } catch (error) {
      // loginError toont de fout in het formulier
      console.error(error);
      return false;
    }
  };

  const register = async (data: RegisterData): Promise<boolean> => {
    try {
      const { token: newToken } = await doRegister(data);
      setSession(newToken);
      return true;
    } catch (error) {
      // registerError toont de fout in het formulier
      console.error(error);
      return false;
    }
  };

  // JWT is stateless: token weggooien = uitgelogd
  const logout = () => {
    setToken(null);
    localStorage.removeItem(JWT_TOKEN_KEY);
  };

  const value = {
    token,
    user,
    error: loginError || registerError || userError,
    loading: loginLoading || registerLoading || userLoading,
    isAuthed: Boolean(token),
    roles: getRoles(token),
    ready: !userLoading,
    login,
    logout,
    register,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
