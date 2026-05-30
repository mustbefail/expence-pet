import type { AgentConfig } from '@expense-pet/shared';
import { cn } from '@/shared/utils/cn';
import { OUTFIT_LABELS } from '../agent.constants';

type Outfit = AgentConfig['agentOutfit'];

type Props = {
  value: Outfit;
  onChange: (value: Outfit) => void;
};

export function AgentOutfitPicker({ value, onChange }: Props) {
  return (
    <div className="grid grid-cols-3 gap-2">
      {(Object.keys(OUTFIT_LABELS) as Outfit[]).map((outfit) => {
        const active = value === outfit;
        return (
          <button
            key={outfit}
            type="button"
            onClick={() => onChange(outfit)}
            aria-pressed={active}
            className={cn(
              'rounded-[var(--radius-md)] border px-3 py-2 text-sm transition-colors',
              active
                ? 'border-accent bg-accent-soft text-accent-fg'
                : 'border-border text-text-secondary hover:border-border-strong',
            )}
          >
            {OUTFIT_LABELS[outfit]}
          </button>
        );
      })}
    </div>
  );
}
