import type { AiObservation } from '@expense-pet/shared';
import Link from 'next/link';
import { Card, WeightedDots } from '@/shared/ui';
import { TOP_OBSERVATIONS_COUNT } from '../dashboard.constants';

type Props = {
  observations: AiObservation[] | undefined;
  isLoading: boolean;
  isError: boolean;
};

const SKELETON_KEYS = ['a', 'b', 'c'];

export function ObservationsPreviewCard({ observations, isLoading, isError }: Props) {
  const top = [...(observations ?? [])]
    .sort((a, b) => b.weight - a.weight)
    .slice(0, TOP_OBSERVATIONS_COUNT);

  return (
    <Card>
      <div className="mb-3 flex items-center justify-between">
        <h2 className="font-semibold text-base text-text-primary">Що знає кіт</h2>
        <Link href="/agent" className="text-accent text-sm hover:underline">
          Усі
        </Link>
      </div>

      {isLoading ? (
        <ul className="space-y-3">
          {SKELETON_KEYS.map((key) => (
            <li
              key={key}
              className="h-10 animate-pulse rounded-[var(--radius-md)] bg-surface-sunken"
            />
          ))}
        </ul>
      ) : isError ? (
        <p className="text-sm text-text-muted">Спостереження зараз недоступні.</p>
      ) : !top.length ? (
        <p className="text-sm text-text-muted">Кіт ще придивляється до твоїх звичок.</p>
      ) : (
        <ul className="divide-y divide-border">
          {top.map((observation) => (
            <li key={observation.id} className="flex items-start gap-3 py-2.5">
              <div className="min-w-0 flex-1">
                <p className="font-medium text-sm text-text-primary">{observation.tag}</p>
                <p className="truncate text-text-muted text-xs">{observation.summary}</p>
              </div>
              <WeightedDots value={observation.weight} className="mt-1 shrink-0" />
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
