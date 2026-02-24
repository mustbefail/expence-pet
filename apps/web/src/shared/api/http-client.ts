import type { ApiErrorResponse, TokenResponse } from '@expense-pet/shared';
import type { QueryFunction } from '@tanstack/react-query';
import { ApiError } from '@/shared/api/app-error.ts';

type Method = 'GET' | 'POST' | 'PUT' | 'DELETE';

interface HttpClientConfig {
  method: Method;
  signal?: AbortSignal;
}

let _token: string | null = null;
let _refreshing: Promise<string> | null = null;
let _onUnauthorized: (() => void) | null = null;

const BASE_URL = `${import.meta.env.VITE_API_URL}/api`;

export const setToken = (token: string) => {
  _token = token;
};
export const clearToken = () => {
  _token = null;
};
export const onUnauthorized = (cb: () => void) => {
  _onUnauthorized = cb;
};

async function refreshAccessToken(): Promise<string> {
  if (_refreshing) return _refreshing;

  _refreshing = fetch(`${BASE_URL}/auth/refresh`, {
    method: 'POST',
    credentials: 'include',
  })
    .then(async (res) => {
      if (!res.ok) throw new ApiError(401, 'Session expired', 'UNAUTHORIZED');
      const { accessToken }: TokenResponse = await res.json();
      _token = accessToken;
      return accessToken;
    })
    .finally(() => {
      _refreshing = null;
    });

  return _refreshing;
}

class HttpClient {
  private readonly endpoint: string;
  private readonly options: HttpClientConfig;

  constructor(endpoint: string, options: HttpClientConfig) {
    this.endpoint = endpoint;
    this.options = options;
  }

  get token(): string | null {
    return _token;
  }

  private request(body: unknown = null, token = _token): Promise<Response> {
    const { method, signal } = this.options;
    return fetch(`${BASE_URL}/${this.endpoint}`, {
      method,
      credentials: 'include',
      signal,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body != null ? JSON.stringify(body) : undefined,
    });
  }

  private async handleResponse<T>(res: Response): Promise<T> {
    if (!res.ok) {
      const { message, error, details }: ApiErrorResponse = await res.json();
      throw new ApiError(res.status, message, error, details);
    }
    return res.json();
  }

  private async fetch<T>(body: unknown = null): Promise<T> {
    const res = await this.request(body);

    if (res.status === 401) {
      try {
        const newToken = await refreshAccessToken();
        const retryRes = await this.request(body, newToken);
        return this.handleResponse<T>(retryRes);
      } catch {
        clearToken();
        _onUnauthorized?.();
        throw new ApiError(401, 'Session expired', 'UNAUTHORIZED');
      }
    }

    return this.handleResponse<T>(res);
  }

  get<T>(): Promise<T> {
    return this.fetch<T>();
  }
  post<T>(body: unknown): Promise<T> {
    return this.fetch<T>(body);
  }
  put<T>(body: unknown): Promise<T> {
    return this.fetch<T>(body);
  }
  delete<T>(): Promise<T> {
    return this.fetch<T>();
  }
}

export const queryFetcher: QueryFunction = ({ queryKey, signal }) => {
  const [endpoint, params] = queryKey as [string, Record<string, unknown>?];

  const url = params
    ? `${endpoint}?${new URLSearchParams(Object.entries(params).map(([k, v]) => [k, String(v)]))}`
    : endpoint;

  return new HttpClient(url, { method: 'GET', signal }).get();
};

export const httpMutation = <T>(
  endpoint: string,
  method: 'POST' | 'PUT' | 'DELETE',
  data?: unknown,
): Promise<T> => {
  const client = new HttpClient(endpoint, { method });
  const methodMap = {
    POST: () => client.post<T>(data),
    PUT: () => client.put<T>(data),
    DELETE: () => client.delete<T>(),
  };
  return methodMap[method]();
};

export { HttpClient };
export default queryFetcher;
