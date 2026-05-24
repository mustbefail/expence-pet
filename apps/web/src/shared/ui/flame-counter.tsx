import { cn } from '@/shared/utils/cn';
import { IconFlame } from './icons';

export type Props = {
  value: number;
  milestones?: number[];
  className?: string;
};

export const FlameCounter = ({ value, milestones = [7, 14, 30], className }: Props) => {
  const isGlowing = milestones.includes(value);

  return (
    <div className={cn('inline-flex items-center gap-1', className)}>
      <span
        className="transition-all duration-300"
        style={{
          color: 'var(--color-fire, #FF6B35)',
          filter: isGlowing ? 'drop-shadow(0 0 6px var(--color-fire, #FF6B35))' : undefined,
        }}
      >
        <IconFlame size={18} />
      </span>
      <span className="font-semibold text-sm text-text-primary tabular-nums">{value}</span>
    </div>
  );
};
