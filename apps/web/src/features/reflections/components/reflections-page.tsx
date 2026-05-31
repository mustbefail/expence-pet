'use client';

import { EmptyState, PageHeader, Spinner } from '@/shared/ui';
import { usePendingChecks } from '../api';
import { PendingCheckCard } from './pending-check-card';

export function ReflectionsPage() {
  const { data: checks, isLoading, isError, refetch } = usePendingChecks();

  return (
    <div className="space-y-6">
      <PageHeader title="Рефлексії" />

      {isLoading && (
        <div className="flex h-48 items-center justify-center">
          <Spinner size="lg" />
        </div>
      )}

      {isError && (
        <EmptyState
          title="Щось пішло не так"
          description="Не вдалося завантажити рефлексії. Спробуй ще раз."
          action={{ label: 'Спробувати ще раз', onClick: () => refetch() }}
        />
      )}

      {!isLoading && !isError && checks?.length === 0 && (
        <EmptyState
          title="Немає покупок для оцінки"
          description="Тут зʼявляться покупки, які потребують твоєї оцінки через деякий час після здійснення."
        />
      )}

      {!isLoading && !isError && checks && checks.length > 0 && (
        <div className="space-y-4">
          {checks.map((check) => (
            <PendingCheckCard key={check.id} check={check} />
          ))}
        </div>
      )}
    </div>
  );
}
