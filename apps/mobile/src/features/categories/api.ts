import type { Category } from '@expense-pet/shared';
import { useQuery } from '@tanstack/react-query';
import { http } from '@/shared/api/http-client';

export const categoryKeys = {
  all: ['categories'] as const,
};

export function useCategories() {
  return useQuery({
    queryKey: categoryKeys.all,
    queryFn: () => http.get<{ categories: Category[] }>('/categories/all'),
    select: (data) => data.categories,
  });
}
