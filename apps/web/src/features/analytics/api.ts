import type {
  AnalyticsActivityResponse,
  AnalyticsCategoriesResponse,
  AnalyticsRegret,
  AnalyticsSummary,
  AnalyticsTrendsResponse,
} from '@expense-pet/shared';
import { useQuery } from '@tanstack/react-query';
import { http } from '@/shared/api/http-client';

export const analyticsKeys = {
  all: ['analytics'] as const,
  summary: (month: string) => ['analytics', 'summary', month] as const,
  categories: (month: string) => ['analytics', 'categories', month] as const,
  trends: (from?: string, to?: string) => ['analytics', 'trends', from, to] as const,
  activity: (from: string, to: string) => ['analytics', 'activity', from, to] as const,
  regret: (from?: string, to?: string) => ['analytics', 'regret', from, to] as const,
};

export function useAnalyticsSummary(month: string, enabled = true) {
  return useQuery({
    queryKey: analyticsKeys.summary(month),
    queryFn: () => http.get<AnalyticsSummary>(`/analytics/summary?month=${month}`),
    enabled: enabled && !!month,
  });
}

export function useAnalyticsCategories(month: string, enabled = true) {
  return useQuery({
    queryKey: analyticsKeys.categories(month),
    queryFn: () =>
      http
        .get<AnalyticsCategoriesResponse>(`/analytics/categories?month=${month}`)
        .then((r) => r.categories),
    enabled: enabled && !!month,
  });
}

export function useAnalyticsTrends(from?: string, to?: string, enabled = true) {
  return useQuery({
    queryKey: analyticsKeys.trends(from, to),
    queryFn: async () => {
      const q = new URLSearchParams();
      if (from) {
        q.set('from', from);
      }
      if (to) {
        q.set('to', to);
      }
      const s = q.toString();
      const r = await http.get<AnalyticsTrendsResponse>(`/analytics/trends${s ? `?${s}` : ''}`);
      return r.trends;
    },
    enabled,
  });
}

export function useAnalyticsActivity(from: string, to: string, enabled = true) {
  return useQuery({
    queryKey: analyticsKeys.activity(from, to),
    queryFn: () =>
      http
        .get<AnalyticsActivityResponse>(`/analytics/activity?from=${from}&to=${to}`)
        .then((r) => r.activity),
    enabled: enabled && !!from && !!to,
  });
}

export function useAnalyticsRegret(from?: string, to?: string, enabled = true) {
  return useQuery({
    queryKey: analyticsKeys.regret(from, to),
    queryFn: () => {
      const q = new URLSearchParams();
      if (from) q.set('from', from);
      if (to) q.set('to', to);
      const s = q.toString();
      return http.get<AnalyticsRegret>(`/analytics/regret${s ? `?${s}` : ''}`);
    },
    enabled,
  });
}
