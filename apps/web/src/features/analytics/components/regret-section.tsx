'use client';

import { categoryKeyFromTitle } from '@/shared/category/category-config';
import { formatUAH } from '@/shared/format';
import { Card, CategoryIcon, EmptyState, Spinner } from '@/shared/ui';
import { REGRET_BUCKETS } from '../analytics.constants';
import { useAnalyticsRegret } from '../api';

function regretBucket(pct: number): { bg: string; color: string } {
  const b =
    REGRET_BUCKETS.find((r) => pct <= r.maxPct) ?? REGRET_BUCKETS[REGRET_BUCKETS.length - 1];
  return {
    bg:
      b.intensity === 0
        ? 'transparent'
        : `color-mix(in srgb, var(--color-danger) ${b.intensity}%, transparent)`,
    color: b.darkText ? 'var(--color-text-primary)' : '#ffffff',
  };
}

function formatMonth(m: string): string {
  return new Date(`${m}-01`).toLocaleDateString('uk-UA', {
    month: 'short',
    year: '2-digit',
    timeZone: 'UTC',
  });
}

export function RegretSection() {
  const { data, isLoading, isError } = useAnalyticsRegret();

  if (isLoading) {
    return (
      <div className="flex h-48 items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  if (isError) {
    return <EmptyState title="Не вдалося завантажити дані про жалкування" />;
  }

  const months = data?.months ?? [];
  const rows = data?.rows ?? [];

  if (rows.length === 0) {
    return (
      <EmptyState
        title="Поки немає даних про жалкування"
        description="Вони з'являться після того, як ви відповісте на запитання після покупки"
      />
    );
  }

  return (
    <div className="space-y-4">
      <Card padding="lg">
        <h2 className="mb-1 font-semibold text-text-primary">Теплова карта жалкування</h2>
        <p className="mb-4 text-sm text-text-secondary">
          Частка витрат, за які ви пошкодували, по категоріях і місяцях
        </p>

        <div className="overflow-x-auto">
          <table className="min-w-full border-separate border-spacing-1 text-sm">
            <thead>
              <tr>
                <th className="sticky left-0 min-w-[160px] bg-surface py-1 pr-3 text-left font-medium text-text-secondary" />
                {months.map((m) => (
                  <th
                    key={m}
                    className="min-w-[72px] px-1 py-1 text-center font-medium text-text-secondary"
                  >
                    {formatMonth(m)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.categoryId}>
                  <td className="sticky left-0 bg-surface py-1 pr-3">
                    <div className="flex items-center gap-2">
                      <CategoryIcon cat={categoryKeyFromTitle(row.title)} size={28} />
                      <span className="truncate text-text-primary">{row.title}</span>
                    </div>
                  </td>
                  {months.map((m) => {
                    const cell = row.cells[m];
                    if (cell === undefined) {
                      return (
                        <td
                          key={m}
                          className="rounded-[var(--radius-sm)] px-2 py-1 text-center text-text-muted tabular-nums"
                        >
                          —
                        </td>
                      );
                    }
                    const { bg, color } = regretBucket(cell.regretPct);
                    return (
                      <td
                        key={m}
                        className="rounded-[var(--radius-sm)] px-2 py-1 text-center tabular-nums"
                        style={{ backgroundColor: bg, color }}
                        title={`Жалкування: ${formatUAH(parseFloat(cell.regretTotal))} з ${formatUAH(parseFloat(cell.answeredTotal))}`}
                      >
                        {cell.regretPct}%
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-5 flex items-center gap-2">
          <span className="text-text-muted text-xs">Менше</span>
          {REGRET_BUCKETS.filter((b) => b.intensity > 0).map((b) => (
            <span
              key={b.intensity}
              className="inline-block h-4 w-6 rounded-[var(--radius-sm)]"
              style={{
                backgroundColor: `color-mix(in srgb, var(--color-danger) ${b.intensity}%, transparent)`,
              }}
            />
          ))}
          <span className="text-text-muted text-xs">Більше</span>
        </div>
      </Card>
    </div>
  );
}
