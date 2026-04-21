import { useCallback, useEffect, useRef, useState } from 'react';

import { API_URL } from './get-api-url';

interface UseSseOptions {
  onToken?: (token: string) => void;
  onDone?: (fullText: string) => void;
  onError?: (error: Error) => void;
}

export function useSse(path: string, accessToken: string | null, options: UseSseOptions = {}) {
  const [text, setText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const abortRef = useRef<AbortController | null>(null);
  const optionsRef = useRef(options);

  useEffect(() => {
    optionsRef.current = options;
  });

  const start = useCallback(async () => {
    abortRef.current?.abort();
    const ctrl = new AbortController();
    abortRef.current = ctrl;

    setIsLoading(true);
    setText('');
    let accumulated = '';

    try {
      const res = await fetch(`${API_URL}${path}`, {
        headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : {},
        signal: ctrl.signal,
      });

      if (!res.ok || !res.body) throw new Error(`SSE error: ${res.status}`);

      const reader = res.body.getReader();
      const decoder = new TextDecoder();

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        const lines = chunk.split('\n');

        for (const line of lines) {
          if (!line.startsWith('data:')) continue;
          const data = line.slice(5).trim();
          if (data === '[DONE]') break;
          try {
            const parsed = JSON.parse(data) as { token?: string };
            if (parsed.token) {
              accumulated += parsed.token;
              setText(accumulated);
              optionsRef.current.onToken?.(parsed.token);
            }
          } catch {
            // ignore malformed SSE lines
          }
        }
      }

      optionsRef.current.onDone?.(accumulated);
    } catch (err) {
      if (!(err instanceof DOMException && err.name === 'AbortError')) {
        optionsRef.current.onError?.(err instanceof Error ? err : new Error(String(err)));
      }
    } finally {
      setIsLoading(false);
    }
  }, [path, accessToken]);

  const stop = useCallback(() => {
    abortRef.current?.abort();
  }, []);

  return { text, isLoading, start, stop };
}
