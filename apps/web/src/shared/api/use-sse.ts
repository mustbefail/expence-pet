'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { http } from './http-client';

const apiBase = process.env.NEXT_PUBLIC_API_URL ?? '/api';

type SseCallbacks = {
  onToken: (text: string) => void;
  onDone: () => void;
  signal: AbortSignal;
};

function processSseLines(lines: string[], cb: SseCallbacks): boolean {
  for (const line of lines) {
    if (line.startsWith('event: error')) continue;
    if (!line.startsWith('data: ')) continue;
    const payload = line.slice(6).trim();
    if (payload === '[DONE]') {
      cb.onDone();
      return true;
    }
    try {
      const parsed = JSON.parse(payload) as { text?: string };
      if (parsed.text) cb.onToken(parsed.text);
    } catch {
      // ignore malformed lines
    }
  }
  return false;
}

async function consumeSseStream(
  url: string,
  headers: Record<string, string>,
  cb: SseCallbacks,
): Promise<void> {
  const res = await fetch(url, { credentials: 'include', headers, signal: cb.signal });
  if (!res.ok || !res.body) throw new Error('Stream request failed');

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';

  while (true) {
    const { value, done } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop() ?? '';

    if (processSseLines(lines, cb)) return;
  }
}

export function useSse(path: string) {
  const [text, setText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const rafRef = useRef<number | null>(null);
  const pendingRef = useRef('');

  const cancelRaf = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  const flushPending = useCallback(() => {
    const delta = pendingRef.current;
    pendingRef.current = '';
    rafRef.current = null;
    if (delta) setText((prev) => prev + delta);
  }, []);

  const scheduleFlush = useCallback(() => {
    if (rafRef.current === null) {
      rafRef.current = requestAnimationFrame(flushPending);
    }
  }, [flushPending]);

  const start = useCallback(async () => {
    if (abortRef.current) abortRef.current.abort();
    cancelRaf();
    pendingRef.current = '';

    const controller = new AbortController();
    abortRef.current = controller;

    setText('');
    setError(null);
    setIsLoading(true);

    const token = http.getAccessToken();
    const headers: Record<string, string> = {};
    if (token) headers.Authorization = `Bearer ${token}`;

    try {
      await consumeSseStream(`${apiBase}${path}`, headers, {
        signal: controller.signal,
        onToken: (delta) => {
          pendingRef.current += delta;
          scheduleFlush();
        },
        onDone: () => {
          cancelRaf();
          flushPending();
          setIsLoading(false);
        },
      });
    } catch (err) {
      cancelRaf();
      flushPending();
      if ((err as Error).name !== 'AbortError') {
        setError('Stream failed');
      }
    } finally {
      setIsLoading(false);
    }
  }, [path, cancelRaf, flushPending, scheduleFlush]);

  const stop = useCallback(() => {
    abortRef.current?.abort();
    cancelRaf();
    setIsLoading(false);
  }, [cancelRaf]);

  useEffect(
    () => () => {
      cancelRaf();
      abortRef.current?.abort();
    },
    [cancelRaf],
  );

  return { text, isLoading, error, start, stop };
}
