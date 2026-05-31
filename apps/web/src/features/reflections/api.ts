import type { PendingCheck, ReflectionCheck, ReflectionSentiment } from '@expense-pet/shared';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { http } from '@/shared/api/http-client';

export const reflectionKeys = {
  all: ['reflections'] as const,
  pending: () => ['reflections', 'pending'] as const,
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
