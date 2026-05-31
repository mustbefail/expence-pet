import Link from 'next/link';
import { Card } from '@/shared/ui';
import { cn } from '@/shared/utils/cn';
import { SHOP_TYPE_LABELS } from '../shop.constants';
import type { ShopItem } from '../shop.schema';
import { RarityBadge } from './rarity-badge';

type Props = {
  item: ShopItem;
  owned: boolean;
  affordable: boolean;
};

export function ShopItemCard({ item, owned, affordable }: Props) {
  return (
    <Link href={`/shop/${item.id}`} className="block">
      <Card className="flex h-full flex-col gap-3 p-4 transition-shadow duration-[120ms] hover:shadow-2">
        <div className="flex items-start justify-between gap-2">
          <RarityBadge rarity={item.rarity} />
          {owned && (
            <span className="inline-flex items-center rounded-full bg-success-soft px-2 py-0.5 font-medium text-success text-xs">
              Є
            </span>
          )}
        </div>

        <div className="flex-1">
          <p className="font-semibold text-sm text-text-primary leading-snug">{item.name}</p>
          <p className="mt-1 line-clamp-2 text-text-secondary text-xs leading-relaxed">
            {item.description}
          </p>
        </div>

        <div className="flex items-center justify-between gap-2">
          <span
            className={cn(
              'font-semibold text-sm tabular-nums',
              affordable ? 'text-text-primary' : 'text-text-muted',
            )}
          >
            {item.pricePoints.toLocaleString('uk-UA')} очок
          </span>
          <span className="text-text-muted text-xs">{SHOP_TYPE_LABELS[item.type]}</span>
        </div>
      </Card>
    </Link>
  );
}
