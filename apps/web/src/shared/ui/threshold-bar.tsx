import { cn } from '@/shared/utils/cn';

export type Props = {
  value: number;
  max: number;
  thresholds?: [number, number];
  big?: boolean;
  label?: string;
  className?: string;
};

export const ThresholdBar = ({
  value,
  max,
  thresholds = [80, 100],
  big = false,
  label,
  className,
}: Props) => {
  const pct = max > 0 ? (value / max) * 100 : 0;
  const clamped = Math.min(pct, 100);
  const overage = pct > 100;

  const fillColor =
    pct >= thresholds[1] ? 'bg-danger' : pct >= thresholds[0] ? 'bg-warning' : 'bg-success';

  return (
    <div className={cn('w-full', className)}>
      {label && (
        <div className="mb-1 flex items-center justify-between text-text-secondary text-xs">
          <span>{label}</span>
          <span className={cn(overage && 'font-medium text-danger')}>{Math.round(pct)}%</span>
        </div>
      )}
      <div
        className={cn(
          'relative w-full overflow-hidden rounded-full bg-surface-sunken',
          big ? 'h-3' : 'h-1.5',
        )}
      >
        <div
          className={cn('h-full rounded-full transition-all duration-300', fillColor)}
          style={{ width: `${clamped}%` }}
        />
        {overage && (
          <div className="absolute top-0 right-0 h-full w-1 animate-pulse rounded-full bg-danger" />
        )}
      </div>
    </div>
  );
};
