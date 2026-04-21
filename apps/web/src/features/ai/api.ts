import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { http } from '@/shared/api/http-client';
import { useSse } from '@/shared/api/use-sse';

interface AiObservation {
  id: number;
  tag: string;
  summary: string;
  weight: number;
  lastTriggeredAt: string;
}

interface AiComment {
  id: string;
  content: string;
  expenseId: string;
}

export const aiKeys = {
  observations: ['ai', 'observations'] as const,
  comment: (expenseId: string) => ['ai', 'comment', expenseId] as const,
};

export function useObservations() {
  return useQuery({
    queryKey: aiKeys.observations,
    queryFn: () =>
      http.get<{ observations: AiObservation[] }>('/ai/observations').then((r) => r.observations),
  });
}

export function useExpenseComment(expenseId: string) {
  return useQuery({
    queryKey: aiKeys.comment(expenseId),
    queryFn: () =>
      http
        .get<{ comment: AiComment | null }>(`/ai/expenses/${expenseId}/comment`)
        .then((r) => r.comment),
    enabled: !!expenseId,
  });
}

export function useExpenseCommentStream(expenseId: string) {
  const qc = useQueryClient();
  const sse = useSse(`/ai/expenses/${expenseId}/stream`);

  const startWithInvalidation = async () => {
    await sse.start();
    qc.invalidateQueries({ queryKey: aiKeys.comment(expenseId) });
    qc.invalidateQueries({ queryKey: aiKeys.observations });
  };

  return {
    ...sse,
    start: startWithInvalidation,
  };
}

export function useDecayObservations() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () =>
      http.post<{ processed: number }>('/ai/observations/decay').then((r) => r.processed),
    onSuccess: () => qc.invalidateQueries({ queryKey: aiKeys.observations }),
  });
}
