import { ApiError } from './api-error';

let accessToken: string | null = null;
let refreshTokenFn: (() => Promise<string>) | null = null;
let inFlightRefresh: Promise<string> | null = null;

export function setAccessToken(token: string | null) {
  accessToken = token;
}

export function setRefreshTokenFn(fn: (() => Promise<string>) | null) {
  refreshTokenFn = fn;
}

const apiBase = process.env.NEXT_PUBLIC_API_URL ?? '/api';

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);
  if (accessToken) headers.set('Authorization', `Bearer ${accessToken}`);
  if (init.body != null) headers.set('Content-Type', 'application/json');

  const res = await fetch(`${apiBase}${path}`, {
    ...init,
    credentials: 'include',
    headers,
  });

  if (res.status === 401 && refreshTokenFn) {
    try {
      if (!inFlightRefresh) {
        inFlightRefresh = refreshTokenFn().finally(() => {
          inFlightRefresh = null;
        });
      }
      const newToken = await inFlightRefresh;
      setAccessToken(newToken);

      const retryHeaders = new Headers(init.headers);
      retryHeaders.set('Authorization', `Bearer ${newToken}`);
      if (init.body != null) retryHeaders.set('Content-Type', 'application/json');
      const retryRes = await fetch(`${apiBase}${path}`, {
        ...init,
        credentials: 'include',
        headers: retryHeaders,
      });
      return parseResponse<T>(retryRes);
    } catch {
      setAccessToken(null);
      throw new ApiError(401, 'Session expired');
    }
  }

  return parseResponse<T>(res);
}

async function parseResponse<T>(res: Response): Promise<T> {
  if (res.status === 204) return undefined as unknown as T;
  const data = await res.json();
  if (!res.ok) {
    throw new ApiError(res.status, data.message ?? 'Request failed', data.details);
  }
  return data as T;
}

export const http = {
  get: <T>(path: string) => request<T>(path, { method: 'GET' }),
  post: <T>(path: string, body?: unknown) =>
    request<T>(path, {
      method: 'POST',
      body: body !== undefined ? JSON.stringify(body) : undefined,
    }),
  put: <T>(path: string, body?: unknown) =>
    request<T>(path, {
      method: 'PUT',
      body: body !== undefined ? JSON.stringify(body) : undefined,
    }),
  patch: <T>(path: string, body?: unknown) =>
    request<T>(path, {
      method: 'PATCH',
      body: body !== undefined ? JSON.stringify(body) : undefined,
    }),
  del: <T>(path: string) => request<T>(path, { method: 'DELETE' }),

  getAccessToken: () => accessToken,
};
