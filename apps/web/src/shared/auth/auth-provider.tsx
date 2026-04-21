'use client';

import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { ApiError } from '@/shared/api/api-error';
import { http, setAccessToken, setRefreshTokenFn } from '@/shared/api/http-client';

interface TokenResponse {
  accessToken: string;
  refreshToken: string;
}

interface AuthContextValue {
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const tokenRef = useRef<string | null>(null);

  const storeToken = useCallback((token: string) => {
    tokenRef.current = token;
    setAccessToken(token);
    setIsAuthenticated(true);
  }, []);

  const clearToken = useCallback(() => {
    tokenRef.current = null;
    setAccessToken(null);
    setIsAuthenticated(false);
  }, []);

  const refresh = useCallback(async (): Promise<string> => {
    const data = await http.post<TokenResponse>('/auth/refresh');
    storeToken(data.accessToken);
    return data.accessToken;
  }, [storeToken]);

  useEffect(() => {
    setRefreshTokenFn(refresh);
    return () => setRefreshTokenFn(null);
  }, [refresh]);

  useEffect(() => {
    refresh()
      .catch(() => clearToken())
      .finally(() => setIsLoading(false));
  }, [refresh, clearToken]);

  const login = useCallback(
    async (email: string, password: string) => {
      const data = await http.post<TokenResponse>('/auth/login', { email, password });
      storeToken(data.accessToken);
    },
    [storeToken],
  );

  const register = useCallback(
    async (email: string, password: string) => {
      const data = await http.post<TokenResponse>('/auth/register', { email, password });
      storeToken(data.accessToken);
    },
    [storeToken],
  );

  const logout = useCallback(async () => {
    try {
      await http.post('/auth/logout');
    } catch (err) {
      if (!(err instanceof ApiError)) throw err;
    } finally {
      clearToken();
    }
  }, [clearToken]);

  return (
    <AuthContext.Provider value={{ isAuthenticated, isLoading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
