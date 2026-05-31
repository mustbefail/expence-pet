import type {
  AdviceLogResponse,
  AdviceResponse,
  CreateAdviceInput,
  PendingCheck,
  ReflectionCheck,
  ReflectionSentiment,
} from '@expense-pet/shared';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { http } from '@/shared/api/http-client';

export const reflectionKeys = {
  all: ['reflections'] as const,
  pending: () => ['reflections', 'pending'] as const,
  log: () => ['reflections', 'advice'] as const,
};

export function usePendingChecks() {
  return useQuery({
    queryKey: reflectionKeys.pending(),
    queryFn: () =>
      http.get<{ checks: PendingCheck[] }>('/reflection/checks/pending').then((r) => r.checks),
  });
}

export function useAnswerCheck() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, sentiment }: { id: string; sentiment: ReflectionSentiment }) =>
      http.patch<{ check: ReflectionCheck }>(`/reflection/checks/${id}/answer`, { sentiment }),
    onSuccess: () => qc.invalidateQueries({ queryKey: reflectionKeys.pending() }),
  });
}

export function useCreateAdvice() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateAdviceInput) => http.post<AdviceResponse>('/reflection/advice', data),
    onSuccess: () => qc.invalidateQueries({ queryKey: reflectionKeys.log() }),
  });
}

export function useResolveAdviceOutcome() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, outcome }: { id: string; outcome: 'BOUGHT' | 'WITHHELD' }) =>
      http
        .patch<{ advice: AdviceResponse }>(`/reflection/advice/${id}/outcome`, { outcome })
        .then((r) => r.advice),
    onSuccess: () => qc.invalidateQueries({ queryKey: reflectionKeys.log() }),
  });
}

export function useAdviceLog() {
  return useQuery({
    queryKey: reflectionKeys.log(),
    queryFn: () => http.get<AdviceLogResponse>('/reflection/advice'),
  });
}
