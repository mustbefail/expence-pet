import { cn } from '@/shared/utils/cn';
import {
  FILTER_LABELS,
  OBSERVATION_FILTERS,
  type ObservationFilter,
} from '../observations.constants';

type Props = {
  value: ObservationFilter;
  onChange: (filter: ObservationFilter) => void;
};

export function ObservationFilterBar({ value, onChange }: Props) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {OBSERVATION_FILTERS.map((filter) => {
        const active = value === filter;
        return (
          <button
            key={filter}
            type="button"
            onClick={() => onChange(filter)}
            aria-pressed={active}
            className={cn(
              'rounded-full border px-3 py-1 text-xs transition-colors',
              active
                ? 'border-accent bg-accent text-white'
                : 'border-border text-text-secondary hover:border-accent hover:text-accent',
            )}
          >
            {FILTER_LABELS[filter]}
          </button>
        );
      })}
    </div>
  );
}
