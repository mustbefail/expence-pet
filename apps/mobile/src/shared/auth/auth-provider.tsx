import type { TokenResponse } from '@expense-pet/shared';
import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { http, setAccessToken, setRefreshTokenFn } from '../api/http-client';
import { secureStorage } from './secure-storage';

const REFRESH_TOKEN_KEY = 'refreshToken';

interface AuthState {
  accessToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

interface AuthContextValue extends AuthState {
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AuthState>({
    accessToken: null,
    isAuthenticated: false,
    isLoading: true,
  });

  const accessTokenRef = useRef<string | null>(null);

  const storeTokens = useCallback(async (tokens: TokenResponse) => {
    accessTokenRef.current = tokens.accessToken;
    setAccessToken(tokens.accessToken);
    await secureStorage.setItemAsync(REFRESH_TOKEN_KEY, tokens.refreshToken);
    setState({ accessToken: tokens.accessToken, isAuthenticated: true, isLoading: false });
  }, []);

  const clearTokens = useCallback(async () => {
    accessTokenRef.current = null;
    setAccessToken(null);
    await secureStorage.deleteItemAsync(REFRESH_TOKEN_KEY);
    setState({ accessToken: null, isAuthenticated: false, isLoading: false });
  }, []);

  const refresh = useCallback(async (): Promise<string> => {
    const storedRefresh = await secureStorage.getItemAsync(REFRESH_TOKEN_KEY);
    if (!storedRefresh) throw new Error('No refresh token');
    const tokens = await http.post<TokenResponse>('/auth/refresh', {
      refreshToken: storedRefresh,
    });
    await storeTokens(tokens);
    return tokens.accessToken;
  }, [storeTokens]);

  // Register refresh function with http client
  useEffect(() => {
    setRefreshTokenFn(refresh);
    return () => setRefreshTokenFn(null);
  }, [refresh]);

  // Restore session on mount
  useEffect(() => {
    (async () => {
      try {
        await refresh();
      } catch {
        await clearTokens();
      }
    })();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const login = useCallback(
    async (email: string, password: string) => {
      const tokens = await http.post<TokenResponse>('/auth/login', { email, password });
      await storeTokens(tokens);
    },
    [storeTokens],
  );

  const register = useCallback(
    async (email: string, password: string) => {
      const tokens = await http.post<TokenResponse>('/auth/register', { email, password });
      await storeTokens(tokens);
    },
    [storeTokens],
  );

  const logout = useCallback(async () => {
    try {
      await http.post('/auth/logout');
    } catch {
      // ignore server errors on logout
    } finally {
      await clearTokens();
    }
  }, [clearTokens]);

  return (
    <AuthContext.Provider value={{ ...state, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
