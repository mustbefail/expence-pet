import type { AiObservation } from '@expense-pet/shared';
import { WeightedDots } from '@/shared/ui';

function formatTriggered(date: AiObservation['lastTriggeredAt']): string {
  const days = Math.floor((Date.now() - new Date(date).getTime()) / 86_400_000);
  if (days <= 0) return 'сьогодні';
  if (days === 1) return 'вчора';
  return `${days} дн. тому`;
}

export function ObservationItem({ observation }: { observation: AiObservation }) {
  return (
    <li className="flex items-start justify-between gap-3 py-3">
      <div className="min-w-0 flex-1">
        <p className="font-medium text-sm text-text-primary">{observation.tag}</p>
        <p className="text-sm text-text-secondary">{observation.summary}</p>
        <p className="mt-1 text-text-muted text-xs">
          Востаннє: {formatTriggered(observation.lastTriggeredAt)}
        </p>
      </div>
      <WeightedDots value={observation.weight} className="mt-1 shrink-0" />
    </li>
  );
}
