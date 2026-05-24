import type { AiComment, AiObservation } from '@expense-pet/shared';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { http } from '@/shared/api/http-client';

export const aiKeys = {
  observations: ['ai', 'observations'] as const,
  comment: (expenseId: string) => ['ai', 'comment', expenseId] as const,
};

export function useAIObservations() {
  return useQuery({
    queryKey: aiKeys.observations,
    queryFn: () =>
      http.get<{ observations: AiObservation[] }>('/ai/observations').then((r) => r.observations),
  });
}

export function useAIComment(expenseId: string) {
  return useQuery({
    queryKey: aiKeys.comment(expenseId),
    queryFn: () =>
      http
        .get<{ comment: AiComment | null }>(`/ai/expenses/${expenseId}/comment`)
        .then((r) => r.comment),
    enabled: !!expenseId,
  });
}

export function useAICommentInvalidate() {
  const qc = useQueryClient();
  return (expenseId: string) => {
    qc.invalidateQueries({ queryKey: aiKeys.comment(expenseId) });
    qc.invalidateQueries({ queryKey: aiKeys.observations });
  };
}
