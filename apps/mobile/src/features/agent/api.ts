import type { AiObservation } from '@expense-pet/shared';
import { useQuery } from '@tanstack/react-query';
import { http } from '@/shared/api/http-client';

export const agentKeys = {
  observations: ['observations'] as const,
};

export function useObservations() {
  return useQuery({
    queryKey: agentKeys.observations,
    queryFn: () => http.get<{ observations: AiObservation[] }>('/ai/observations'),
    select: (data) => data.observations,
  });
}
