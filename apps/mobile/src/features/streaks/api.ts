import { useQuery } from '@tanstack/react-query';

export function useStreak() {
  return useQuery({
    queryKey: ['streak'],
    queryFn: async () => 7, // placeholder — real API not yet implemented
    staleTime: Number.POSITIVE_INFINITY,
  });
}
