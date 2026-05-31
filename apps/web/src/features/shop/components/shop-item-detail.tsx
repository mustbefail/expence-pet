'use client';

import type { ReactNode } from 'react';
import { PetCat } from '@/features/agent';
import { Button } from '@/shared/ui';
import { SHOP_TYPE_LABELS } from '../shop.constants';
import type { ShopItem } from '../shop.schema';
import { RarityBadge } from './rarity-badge';

type Props = {
  item: ShopItem;
  balance: number;
  onBuy: () => void;
  isBuying?: boolean;
};

const PREVIEW_BY_TYPE: Record<ShopItem['type'], (item: ShopItem) => ReactNode> = {
  SKIN: (item) => (
    <div className="flex justify-center">
      <PetCat state="happy" outfit={item.previewOutfit ?? 'default'} size="lg" />
    </div>
  ),
  BACKGROUND: (_item) => (
    <div className="flex justify-center rounded-[var(--radius-lg)] bg-surface-sunken p-6">
      <PetCat state="happy" outfit="default" size="lg" />
    </div>
  ),
  SOUND: (_item) => (
    <div className="flex flex-col items-center gap-4">
      <PetCat state="happy" outfit="default" size="lg" />
      <button
        type="button"
        disabled
        className="inline-flex cursor-not-allowed items-center gap-2 rounded-[var(--radius-md)] bg-surface-sunken px-4 py-2 font-medium text-sm text-text-muted opacity-60"
        aria-label="Відтворити звук"
      >
        ▶ Звук недоступний у демо
      </button>
    </div>
  ),
};

export function ShopItemDetail({ item, balance, onBuy, isBuying = false }: Props) {
  const affordable = item.pricePoints <= balance;

  return (
    <div className="mx-auto max-w-md space-y-6">
      {PREVIEW_BY_TYPE[item.type](item)}

      <div className="space-y-3">
        <div className="flex items-start justify-between gap-3">
          <h2 className="font-semibold text-text-primary text-xl">{item.name}</h2>
          <RarityBadge rarity={item.rarity} />
        </div>

        <p className="text-sm text-text-secondary leading-relaxed">{item.description}</p>

        <p className="text-text-muted text-xs">{SHOP_TYPE_LABELS[item.type]}</p>
      </div>

      <div className="rounded-[var(--radius-lg)] bg-surface-sunken p-4">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-text-muted text-xs">Вартість</p>
            <p className="font-semibold text-lg text-text-primary tabular-nums">
              {item.pricePoints.toLocaleString('uk-UA')} очок
            </p>
          </div>
          <div className="text-right">
            <p className="text-text-muted text-xs">Твій баланс</p>
            <p className="font-semibold text-sm text-text-secondary tabular-nums">
              {balance.toLocaleString('uk-UA')} очок
            </p>
          </div>
        </div>

        {!affordable && <p className="mt-2 text-danger text-xs">Недостатньо очок для покупки</p>}
      </div>

      <Button
        variant="primary"
        size="lg"
        disabled={!affordable}
        loading={isBuying}
        onClick={onBuy}
        className="w-full"
      >
        Придбати
      </Button>
    </div>
  );
}
