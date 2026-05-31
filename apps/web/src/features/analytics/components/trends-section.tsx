'use client';

import dynamic from 'next/dynamic';
import { Card, EmptyState, Spinner } from '@/shared/ui';
import { defaultActivityRange } from '../analytics.constants';
import { useAnalyticsActivity, useAnalyticsTrends } from '../api';
import { ActivityHeatmap } from './activity-heatmap';

const LineChart = dynamic(() => import('./line-chart').then((m) => m.LineChart), {
  ssr: false,
  loading: () => (
    <div className="h-64 w-full animate-pulse rounded-[var(--radius-lg)] bg-surface-sunken" />
  ),
});

export function TrendsSection() {
  const trends = useAnalyticsTrends();
  const range = defaultActivityRange();
  const activity = useAnalyticsActivity(range.from, range.to);

  const trendData = trends.data ?? [];
  const activityData = activity.data ?? [];

  return (
    <div className="space-y-6">
      <Card padding="lg">
        <h2 className="mb-3 font-semibold text-text-primary">Витрати vs бюджет</h2>
        {trends.isLoading ? (
          <div className="flex h-64 items-center justify-center">
            <Spinner size="lg" />
          </div>
        ) : trends.isError ? (
          <EmptyState title="Не вдалося завантажити тренди" />
        ) : trendData.length ? (
          <>
            <LineChart data={trendData} ariaLabel="Графік витрат і бюджету за місяцями" />
            <details className="mt-3 text-sm text-text-secondary">
              <summary className="cursor-pointer">Дані таблицею</summary>
              <table className="mt-2 w-full text-left">
                <thead>
                  <tr className="text-text-muted">
                    <th className="py-1 font-medium">Місяць</th>
                    <th className="py-1 font-medium">Витрати</th>
                    <th className="py-1 font-medium">Бюджет</th>
                  </tr>
                </thead>
                <tbody>
                  {trendData.map((t) => (
                    <tr key={t.month}>
                      <td className="py-1">{t.month}</td>
                      <td className="py-1 tabular-nums">{t.spent}</td>
                      <td className="py-1 tabular-nums">{t.budget ?? '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </details>
          </>
        ) : (
          <p className="py-8 text-center text-sm text-text-secondary">Немає даних.</p>
        )}
      </Card>

      <Card padding="lg">
        <h2 className="mb-3 font-semibold text-text-primary">Активність</h2>
        {activity.isLoading ? (
          <div className="flex h-32 items-center justify-center">
            <Spinner />
          </div>
        ) : activity.isError ? (
          <EmptyState title="Не вдалося завантажити активність" />
        ) : (
          <>
            <ActivityHeatmap data={activityData} />
            <details className="mt-3 text-sm text-text-secondary">
              <summary className="cursor-pointer">Дані таблицею</summary>
              <table className="mt-2 w-full text-left">
                <thead>
                  <tr className="text-text-muted">
                    <th className="py-1 font-medium">Дата</th>
                    <th className="py-1 font-medium">К-сть</th>
                    <th className="py-1 font-medium">Сума</th>
                  </tr>
                </thead>
                <tbody>
                  {activityData.map((a) => (
                    <tr key={a.date}>
                      <td className="py-1">{a.date}</td>
                      <td className="py-1 tabular-nums">{a.count}</td>
                      <td className="py-1 tabular-nums">{a.total}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </details>
          </>
        )}
      </Card>
    </div>
  );
}
