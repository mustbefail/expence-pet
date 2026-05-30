'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useCategories } from '@/features/categories/api';
import { Button, Card, EmptyState, IconPlus, PageHeader } from '@/shared/ui';
import { useExpenses } from '../api';
import { PAGE_SIZE } from '../expenses.constants';
import { groupByDay } from '../utils/group-by-day';
import { ExpenseDayGroup } from './expense-day-group';
import { ExpenseFilterBar } from './expense-filter-bar';

const SKELETON_KEYS = ['a', 'b', 'c', 'd', 'e'];

function getCurrentMonth(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
}

export function ExpensesListPage() {
  const router = useRouter();
  const [month, setMonth] = useState(getCurrentMonth());
  const [selected, setSelected] = useState<number[]>([]);
  const [page, setPage] = useState(1);

  const { data, isLoading, isError } = useExpenses({
    month,
    categoriesId: selected.length ? selected : undefined,
    page,
    limit: PAGE_SIZE,
  });
  const { data: categories } = useCategories();

  const toggle = (id: number) => {
    setSelected((prev) => (prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id]));
    setPage(1);
  };

  const groups = data ? groupByDay(data.expenses) : [];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Витрати"
        actions={
          <Link
            href="/expenses/new"
            className="inline-flex items-center gap-1.5 rounded-[var(--radius-md)] bg-accent px-4 py-2 font-medium text-sm text-white transition-colors hover:bg-accent-hover"
          >
            <IconPlus size={16} /> Додати
          </Link>
        }
      />

      <Card padding="sm">
        <ExpenseFilterBar
          month={month}
          onMonthChange={(m) => {
            setMonth(m);
            setPage(1);
          }}
          categories={categories}
          selected={selected}
          onToggle={toggle}
        />
      </Card>

      {isLoading ? (
        <Card padding="sm">
          <ul className="divide-y divide-border">
            {SKELETON_KEYS.map((key) => (
              <li key={key} className="flex items-center gap-3 py-3">
                <div className="h-9 w-9 shrink-0 animate-pulse rounded-[var(--radius-md)] bg-surface-sunken" />
                <div className="flex-1 space-y-1.5">
                  <div className="h-3 w-1/3 animate-pulse rounded-full bg-surface-sunken" />
                  <div className="h-2.5 w-1/2 animate-pulse rounded-full bg-surface-sunken" />
                </div>
              </li>
            ))}
          </ul>
        </Card>
      ) : isError ? (
        <Card padding="sm">
          <p className="text-danger text-sm">Не вдалося завантажити витрати.</p>
        </Card>
      ) : !data?.expenses.length ? (
        <EmptyState
          title="Поки що порожньо"
          description="Додай першу витрату, щоб почати стежити за тратами."
          action={{ label: 'Додати витрату', onClick: () => router.push('/expenses/new') }}
        />
      ) : (
        <Card padding="sm">
          <div className="space-y-5">
            {groups.map((group) => (
              <ExpenseDayGroup key={group.date} group={group} />
            ))}
          </div>
          {data.pagination.totalPages > 1 && (
            <div className="flex items-center justify-center gap-3 pt-4">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setPage((p) => p - 1)}
                disabled={!data.pagination.hasPrev}
              >
                Назад
              </Button>
              <span className="text-sm text-text-muted tabular-nums">
                {page} / {data.pagination.totalPages}
              </span>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setPage((p) => p + 1)}
                disabled={!data.pagination.hasNext}
              >
                Далі
              </Button>
            </div>
          )}
        </Card>
      )}
    </div>
  );
}
