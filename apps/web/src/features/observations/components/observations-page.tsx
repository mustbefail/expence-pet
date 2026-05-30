'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Card, EmptyState, PageHeader, Spinner } from '@/shared/ui';
import { useObservations } from '../hooks/use-observations';
import type { ObservationFilter } from '../observations.constants';
import { ObservationFilterBar } from './observation-filter-bar';
import { ObservationList } from './observation-list';

export function ObservationsPage() {
  const router = useRouter();
  const [filter, setFilter] = useState<ObservationFilter>('all');
  const { observations, isLoading, isError } = useObservations(filter);

  return (
    <div className="space-y-6">
      <PageHeader title="Що знає кіт" back={() => router.back()} />
      <ObservationFilterBar value={filter} onChange={setFilter} />

      {isLoading ? (
        <div className="flex h-48 items-center justify-center">
          <Spinner size="lg" />
        </div>
      ) : isError ? (
        <Card padding="sm">
          <p className="text-danger text-sm">Не вдалося завантажити спостереження.</p>
        </Card>
      ) : !observations.length ? (
        <EmptyState title="Поки що порожньо" description="Кіт ще придивляється до твоїх звичок." />
      ) : (
        <Card padding="sm">
          <ObservationList observations={observations} />
        </Card>
      )}
    </div>
  );
}
