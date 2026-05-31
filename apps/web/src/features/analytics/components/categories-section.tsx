'use client';

import dynamic from 'next/dynamic';
import { categoryKeyFromTitle } from '@/shared/category/category-config';
import { formatUAH } from '@/shared/format';
import { Card, CategoryIcon, EmptyState, Spinner } from '@/shared/ui';
import { currentMonth, DONUT_COLORS } from '../analytics.constants';
import { useAnalyticsCategories } from '../api';

const DonutChart = dynamic(() => import('./donut-chart').then((m) => m.DonutChart), {
  ssr: false,
  loading: () => (
    <div className="h-56 w-full animate-pulse rounded-[var(--radius-lg)] bg-surface-sunken" />
  ),
});

export function CategoriesSection() {
  const month = currentMonth();
  const { data, isLoading, isError } = useAnalyticsCategories(month);

  if (isLoading) {
    return (
      <div className="flex h-56 items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  if (isError) {
    return <EmptyState title="Не вдалося завантажити категорії" />;
  }

  const categories = data ?? [];

  if (!categories.length) {
    return (
      <EmptyState
        title="Немає витрат за цей місяць"
        description="Додай витрати, щоб побачити розподіл за категоріями."
      />
    );
  }

  return (
    <div className="space-y-6">
      <Card padding="lg">
        <DonutChart
          data={categories.map((c) => ({ label: c.title, total: c.total }))}
          ariaLabel="Кругова діаграма витрат за категоріями"
        />
      </Card>

      <Card padding="sm">
        <ul className="divide-y divide-border">
          {categories.map((c, i) => (
            <li key={c.categoryId} className="flex items-center gap-3 px-2 py-3">
              <CategoryIcon cat={categoryKeyFromTitle(c.title)} size={36} />
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="truncate font-medium text-text-primary">{c.title}</span>
                  <span className="text-sm text-text-secondary tabular-nums">
                    {formatUAH(Number(c.total))}
                  </span>
                </div>
                <div className="mt-1.5 flex items-center gap-2">
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface-sunken">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${c.pct}%`,
                        backgroundColor: DONUT_COLORS[i % DONUT_COLORS.length],
                      }}
                    />
                  </div>
                  <span className="w-10 text-right text-text-muted text-xs tabular-nums">
                    {c.pct}%
                  </span>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </Card>

      <details className="text-sm text-text-secondary">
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
            {categories.map((c) => (
              <tr key={c.categoryId}>
                <td className="py-1">{c.title}</td>
                <td className="py-1 tabular-nums">{c.total}</td>
                <td className="py-1 tabular-nums">{c.pct}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </div>
  );
}
