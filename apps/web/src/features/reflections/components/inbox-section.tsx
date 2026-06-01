'use client';

import { EmptyState, Spinner } from '@/shared/ui';
import { usePendingChecks } from '../api';
import { PendingCheckCard } from './pending-check-card';

export function InboxSection() {
  const { data: checks, isLoading, isError, refetch } = usePendingChecks();

  if (isLoading) {
    return (
      <div className="flex h-48 items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  if (isError) {
    return (
      <EmptyState
        title="Щось пішло не так"
        description="Не вдалося завантажити рефлексії. Спробуй ще раз."
        action={{ label: 'Спробувати ще раз', onClick: () => refetch() }}
      />
    );
  }

  if (!checks || checks.length === 0) {
    return (
      <EmptyState
        title="Немає покупок для оцінки"
        description="Тут зʼявляться покупки, які потребують твоєї оцінки через деякий час після здійснення."
      />
    );
  }

  return (
    <div
      className="space-y-4"
      style={{ contentVisibility: 'auto', containIntrinsicSize: '0 600px' }}
    >
      {checks.map((check) => (
        <PendingCheckCard key={check.id} check={check} />
      ))}
    </div>
  );
}
