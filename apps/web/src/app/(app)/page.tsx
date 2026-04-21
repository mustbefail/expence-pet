'use client';

import { Plus, TrendingUp } from 'lucide-react';
import Link from 'next/link';
import { useCurrentBudget } from '@/features/budgets/api';
import { useExpenses, useMonthlySpent } from '@/features/expenses/api';
import { useUser } from '@/features/user/api';
import { Card, PageHeader, ProgressBar, Spinner } from '@/shared/ui';

function formatCurrency(amount: number, currency = 'UAH') {
  return new Intl.NumberFormat('uk-UA', { style: 'currency', currency }).format(amount);
}

function getCurrentMonth() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

const currentMonth = getCurrentMonth();

export default function DashboardPage() {
  const { data: user, isLoading: loadingUser } = useUser();
  const { data: budget, isLoading: loadingBudget } = useCurrentBudget();
  const { data: spent, isLoading: loadingSpent } = useMonthlySpent(currentMonth);
  const { data: recentData, isLoading: loadingExpenses } = useExpenses({ limit: 5, page: 1 });

  const isLoading = loadingUser || loadingBudget || loadingSpent || loadingExpenses;

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  const budgetAmount = budget ? Number(budget.amount) : 0;
  const spentAmount = spent ?? 0;
  const currency = user?.currency ?? 'UAH';

  return (
    <div className="space-y-6">
      <PageHeader
        title="Dashboard"
        actions={
          <Link
            href="/expenses/new"
            className="inline-flex items-center gap-1.5 rounded-md bg-accent px-4 py-2 font-medium text-sm text-white transition-colors hover:bg-accent-hover"
          >
            <Plus className="h-4 w-4" /> Add expense
          </Link>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {/* Budget card */}
        <Card className="sm:col-span-2 lg:col-span-2">
          <p className="text-ink-3 text-sm">Budget this month</p>
          {budgetAmount > 0 ? (
            <>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="font-bold text-2xl text-ink-1">
                  {formatCurrency(spentAmount, currency)}
                </span>
                <span className="text-ink-3 text-sm">
                  / {formatCurrency(budgetAmount, currency)}
                </span>
              </div>
              <ProgressBar value={spentAmount} max={budgetAmount} className="mt-3" />
            </>
          ) : (
            <div className="mt-2">
              <p className="text-ink-2 text-sm">
                No budget set.{' '}
                <Link href="/budgets" className="text-accent hover:underline">
                  Set a limit
                </Link>
              </p>
              {spentAmount > 0 && (
                <p className="mt-1 font-bold text-2xl text-ink-1">
                  {formatCurrency(spentAmount, currency)} spent
                </p>
              )}
            </div>
          )}
        </Card>

        {/* Stats card */}
        {user && (
          <Card>
            <div className="flex items-center gap-2 text-ink-3 text-sm">
              <TrendingUp className="h-4 w-4" />
              Stats
            </div>
            <div className="mt-3 space-y-2">
              <div>
                <p className="text-ink-3 text-xs">Points</p>
                <p className="font-semibold text-ink-1 text-lg">{(user as any).points ?? 0}</p>
              </div>
              <div>
                <p className="text-ink-3 text-xs">Streak</p>
                <p className="font-semibold text-ink-1 text-lg">
                  {(user as any).currentStreak ?? 0} days
                </p>
              </div>
              <div>
                <p className="text-ink-3 text-xs">Level</p>
                <p className="font-semibold text-ink-1 text-lg">{(user as any).level ?? 1}</p>
              </div>
            </div>
          </Card>
        )}
      </div>

      {/* Recent expenses */}
      <Card>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-semibold text-ink-1">Recent expenses</h2>
          <Link href="/expenses" className="text-accent text-sm hover:underline">
            View all
          </Link>
        </div>
        {!recentData?.expenses.length ? (
          <p className="text-ink-3 text-sm">No expenses yet.</p>
        ) : (
          <ul className="divide-y divide-border">
            {recentData.expenses.map((expense) => (
              <li key={expense.id}>
                <Link
                  href={`/expenses/${expense.id}`}
                  className="flex items-center justify-between py-3 transition-colors hover:text-accent"
                >
                  <div>
                    <p className="font-medium text-ink-1 text-sm">{expense.category.title}</p>
                    <p className="text-ink-3 text-xs">
                      {expense.description ?? new Date(expense.date).toLocaleDateString('uk-UA')}
                    </p>
                  </div>
                  <span className="font-semibold text-ink-1 text-sm">
                    {formatCurrency(Number(expense.amount), currency)}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
