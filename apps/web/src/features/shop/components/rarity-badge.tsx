import { cn } from '@/shared/utils/cn';
import { RARITY_CLASSES, RARITY_LABELS } from '../shop.constants';
import type { Rarity } from '../shop.schema';

type Props = {
  rarity: Rarity;
  className?: string;
};

export function RarityBadge({ rarity, className }: Props) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2 py-0.5 font-medium text-xs',
        RARITY_CLASSES[rarity],
        className,
      )}
    >
      {RARITY_LABELS[rarity]}
    </span>
  );
}
