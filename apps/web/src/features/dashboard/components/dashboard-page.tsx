'use client';

import Link from 'next/link';
import { FlameCounter, IconPlus } from '@/shared/ui';
import { STREAK_MILESTONES } from '../dashboard.constants';
import { useDashboard } from '../hooks/use-dashboard';
import { BudgetOverviewCard } from './budget-overview-card';
import { DailyTaskCard } from './daily-task-card';
import { ObservationsPreviewCard } from './observations-preview-card';
import { RecentExpensesCard } from './recent-expenses-card';
import { StatsRow } from './stats-row';

export function DashboardPage() {
  const { user, budget, spent, recent, observations } = useDashboard();
  const streak = user.data?.currentStreak ?? 0;

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-semibold text-2xl text-text-primary">Привіт 👋</h1>
          <p className="text-sm text-text-secondary">Твій кіт уважно стежить за витратами.</p>
        </div>
        <div className="flex items-center gap-4">
          <FlameCounter value={streak} milestones={STREAK_MILESTONES} />
          <Link
            href="/expenses/new"
            className="inline-flex items-center gap-1.5 rounded-[var(--radius-md)] bg-accent px-4 py-2 font-medium text-sm text-white transition-colors hover:bg-accent-hover"
          >
            <IconPlus size={16} /> Додати витрату
          </Link>
        </div>
      </header>

      <BudgetOverviewCard
        budget={budget.data}
        spent={spent.data}
        isLoading={budget.isLoading || spent.isLoading}
        isError={budget.isError || spent.isError}
      />

      <StatsRow user={user.data} isLoading={user.isLoading} isError={user.isError} />

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <RecentExpensesCard
          expenses={recent.data?.expenses}
          isLoading={recent.isLoading}
          isError={recent.isError}
        />
        <div className="space-y-6">
          <DailyTaskCard expenses={recent.data?.expenses} isLoading={recent.isLoading} />
          <ObservationsPreviewCard
            observations={observations.data}
            isLoading={observations.isLoading}
            isError={observations.isError}
          />
        </div>
      </div>
    </div>
  );
}
