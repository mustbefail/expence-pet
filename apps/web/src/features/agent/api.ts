import type { AgentConfig, UpdateAgentInput } from '@expense-pet/shared';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { http } from '@/shared/api/http-client';

export const agentKeys = {
  me: ['agent', 'me'] as const,
};

export function useAgent() {
  return useQuery({
    queryKey: agentKeys.me,
    queryFn: () => http.get<{ agent: AgentConfig }>('/agent/').then((r) => r.agent),
  });
}

export function useUpdateAgent() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: UpdateAgentInput) =>
      http.put<{ agent: AgentConfig }>('/agent/', data).then((r) => r.agent),
    onSuccess: () => qc.invalidateQueries({ queryKey: agentKeys.me }),
  });
}
