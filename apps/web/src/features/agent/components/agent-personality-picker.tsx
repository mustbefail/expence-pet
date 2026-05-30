import type { AgentConfig } from '@expense-pet/shared';
import { cn } from '@/shared/utils/cn';
import { PERSONALITY_LABELS } from '../agent.constants';

type Personality = AgentConfig['aiPersonality'];

type Props = {
  value: Personality;
  onChange: (value: Personality) => void;
};

export function AgentPersonalityPicker({ value, onChange }: Props) {
  return (
    <div className="flex flex-wrap gap-2">
      {(Object.keys(PERSONALITY_LABELS) as Personality[]).map((personality) => {
        const active = value === personality;
        return (
          <button
            key={personality}
            type="button"
            onClick={() => onChange(personality)}
            aria-pressed={active}
            className={cn(
              'rounded-full border px-3 py-1.5 text-sm transition-colors',
              active
                ? 'border-accent bg-accent-soft text-accent-fg'
                : 'border-border text-text-secondary hover:border-accent',
            )}
          >
            {PERSONALITY_LABELS[personality]}
          </button>
        );
      })}
    </div>
  );
}
