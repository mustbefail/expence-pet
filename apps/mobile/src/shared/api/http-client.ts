import { ApiError } from './api-error';

const API_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:3000';

type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

let accessToken: string | null = null;
let refreshTokenFn: (() => Promise<string>) | null = null;

export function setAccessToken(token: string | null) {
  accessToken = token;
}

export function setRefreshTokenFn(fn: (() => Promise<string>) | null) {
  refreshTokenFn = fn;
}

async function request<T>(
  method: HttpMethod,
  path: string,
  body?: unknown,
  retry = true,
): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };

  if (accessToken) {
    headers.Authorization = `Bearer ${accessToken}`;
  }

  const res = await fetch(`${API_URL}${path}`, {
    method,
    headers,
    body: body != null ? JSON.stringify(body) : undefined,
  });

  if (res.status === 401 && retry && refreshTokenFn) {
    try {
      const newToken = await refreshTokenFn();
      setAccessToken(newToken);
      return request<T>(method, path, body, false);
    } catch {
      setAccessToken(null);
      throw new ApiError(401, 'Unauthorized');
    }
  }

  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new ApiError(res.status, data.message ?? res.statusText, data.errors);
  }

  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}

export const http = {
  get: <T>(path: string) => request<T>('GET', path),
  post: <T>(path: string, body?: unknown) => request<T>('POST', path, body),
  put: <T>(path: string, body?: unknown) => request<T>('PUT', path, body),
  patch: <T>(path: string, body?: unknown) => request<T>('PATCH', path, body),
  delete: <T>(path: string) => request<T>('DELETE', path),
};
