'use client';

import { useCallback, useReducer, useRef } from 'react';
import { http } from '@/shared/api/http-client';
import type { AIStreamEvent } from '../ai.types';

const apiBase = process.env.NEXT_PUBLIC_API_URL ?? '/api';

type StreamState = {
  text: string;
  isStreaming: boolean;
  isDone: boolean;
  error: string | null;
};

type StreamAction =
  | { type: 'start' }
  | { type: 'token'; text: string }
  | { type: 'done' }
  | { type: 'error'; message: string }
  | { type: 'reset' };

const initial: StreamState = { text: '', isStreaming: false, isDone: false, error: null };

function reducer(state: StreamState, action: StreamAction): StreamState {
  switch (action.type) {
    case 'start':
      return { text: '', isStreaming: true, isDone: false, error: null };
    case 'token':
      return { ...state, text: state.text + action.text };
    case 'done':
      return { ...state, isStreaming: false, isDone: true };
    case 'error':
      return { ...state, isStreaming: false, error: action.message };
    case 'reset':
      return initial;
  }
}

export function parseSSE(line: string): AIStreamEvent | null {
  if (!line.startsWith('data: ')) return null;
  const payload = line.slice(6).trim();
  if (payload === '[DONE]') return { type: 'done' };
  try {
    const parsed = JSON.parse(payload) as { text?: string; message?: string };
    if (parsed.text !== undefined) return { type: 'token', text: parsed.text };
    if (parsed.message !== undefined) return { type: 'error', message: parsed.message };
  } catch {
    // ignore malformed lines
  }
  return null;
}

function processLines(
  lines: string[],
  initialErrorFlag: boolean,
  onEvent: (event: AIStreamEvent, isErrorContext: boolean) => boolean,
): { isErrorEvent: boolean; shouldStop: boolean } {
  let isErrorEvent = initialErrorFlag;
  for (const line of lines) {
    if (line.startsWith('event: error')) {
      isErrorEvent = true;
      continue;
    }
    if (line === '') {
      isErrorEvent = false;
      continue;
    }
    const event = parseSSE(line);
    if (!event) continue;
    if (onEvent(event, isErrorEvent)) return { isErrorEvent, shouldStop: true };
  }
  return { isErrorEvent, shouldStop: false };
}

async function readStream(
  reader: ReadableStreamDefaultReader<Uint8Array>,
  onEvent: (event: AIStreamEvent, isErrorContext: boolean) => boolean,
): Promise<void> {
  const decoder = new TextDecoder();
  let buffer = '';
  let isErrorEvent = false;

  while (true) {
    const { value, done } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop() ?? '';

    const result = processLines(lines, isErrorEvent, onEvent);
    isErrorEvent = result.isErrorEvent;
    if (result.shouldStop) return;
  }
}

export function useAIStream(expenseId: string) {
  const [state, dispatch] = useReducer(reducer, initial);
  const abortRef = useRef<AbortController | null>(null);

  const start = useCallback(async () => {
    if (abortRef.current) abortRef.current.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    dispatch({ type: 'start' });

    const token = http.getAccessToken();
    const headers: Record<string, string> = {};
    if (token) headers.Authorization = `Bearer ${token}`;

    try {
      const res = await fetch(`${apiBase}/ai/expenses/${expenseId}/stream`, {
        credentials: 'include',
        headers,
        signal: controller.signal,
      });

      if (!res.ok || !res.body) throw new Error('Stream request failed');

      await readStream(res.body.getReader(), (event, isErrorContext) => {
        if (isErrorContext && event.type === 'token') {
          dispatch({ type: 'error', message: event.text });
        } else {
          dispatch(event);
        }
        return event.type === 'done';
      });
    } catch (err) {
      if ((err as Error).name !== 'AbortError') {
        dispatch({ type: 'error', message: 'Stream failed' });
      }
    }
  }, [expenseId]);

  const stop = useCallback(() => {
    abortRef.current?.abort();
    dispatch({ type: 'done' });
  }, []);

  const reset = useCallback(() => {
    abortRef.current?.abort();
    dispatch({ type: 'reset' });
  }, []);

  return { ...state, start, stop, reset };
}
