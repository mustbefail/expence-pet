'use client';

import dynamic from 'next/dynamic';
import { formatUAH } from '@/shared/format';
import { Card, EmptyState, Spinner, StatCard } from '@/shared/ui';
import { currentMonth } from '../analytics.constants';
import { useAnalyticsCategories, useAnalyticsSummary } from '../api';

const DonutChart = dynamic(() => import('./donut-chart').then((m) => m.DonutChart), {
  ssr: false,
  loading: () => (
    <div className="h-56 w-full animate-pulse rounded-[var(--radius-lg)] bg-surface-sunken" />
  ),
});

export function OverviewSection() {
  const month = currentMonth();
  const summary = useAnalyticsSummary(month);
  const categories = useAnalyticsCategories(month);

  if (summary.isLoading) {
    return (
      <div className="flex h-56 items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  if (summary.isError || !summary.data) {
    return <EmptyState title="Не вдалося завантажити підсумок" />;
  }

  const s = summary.data;
  const categoryRows = categories.data ?? [];
  const donutData = categoryRows.map((c) => ({ label: c.title, total: c.total }));

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard value={formatUAH(Number(s.totalSpent))} label="Витрачено" />
        <StatCard value={s.expenseCount} label="К-сть витрат" />
        <StatCard value={s.daysActive} label="Активних днів" />
        <StatCard value={s.topCategory?.title ?? '—'} label="Топ-категорія" />
      </div>

      <Card padding="lg">
        <h2 className="mb-2 font-semibold text-text-primary">Розподіл за категоріями</h2>
        {categories.isLoading ? (
          <div className="flex h-56 items-center justify-center">
            <Spinner />
          </div>
        ) : donutData.length ? (
          <>
            <DonutChart data={donutData} ariaLabel="Кругова діаграма витрат за категоріями" />
            <details className="mt-3 text-sm text-text-secondary">
              <summary className="cursor-pointer">Дані таблицею</summary>
              <table className="mt-2 w-full text-left">
                <thead>
                  <tr className="text-text-muted">
                    <th className="py-1 font-medium">Категорія</th>
                    <th className="py-1 font-medium">Сума</th>
                    <th className="py-1 font-medium">%</th>
                  </tr>
                </thead>
                <tbody>
                  {categoryRows.map((c) => (
                    <tr key={c.categoryId}>
                      <td className="py-1">{c.title}</td>
                      <td className="py-1 tabular-nums">{c.total}</td>
                      <td className="py-1 tabular-nums">{c.pct}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </details>
          </>
        ) : (
          <p className="py-8 text-center text-sm text-text-secondary">Немає даних за цей місяць.</p>
        )}
      </Card>
    </div>
  );
}
