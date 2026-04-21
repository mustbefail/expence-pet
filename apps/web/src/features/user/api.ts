import type { UserUpdateInput } from '@expense-pet/shared';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { http } from '@/shared/api/http-client';

interface UserSafe {
  id: string;
  name: string;
  email: string;
  currency: string;
  dob: string | null;
  gender: string | null;
  points?: number;
  currentStreak?: number;
  level?: number;
}

export const userKeys = {
  me: ['user', 'me'] as const,
};

export function useUser() {
  return useQuery({
    queryKey: userKeys.me,
    queryFn: () => http.get<{ user: UserSafe }>('/user/').then((r) => r.user),
  });
}

export function useUpdateUser() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: UserUpdateInput) =>
      http.put<{ user: UserSafe }>('/user/', data).then((r) => r.user),
    onSuccess: () => qc.invalidateQueries({ queryKey: userKeys.me }),
  });
}

export function useDeleteAccount() {
  return useMutation({
    mutationFn: () => http.del<{ message: string; userId: string }>('/user/'),
  });
}
