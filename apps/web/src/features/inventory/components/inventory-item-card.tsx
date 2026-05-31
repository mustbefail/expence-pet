'use client';

import { PetCat } from '@/features/agent';
import type { InventoryItem, ShopItem } from '@/features/shop';
import { RarityBadge } from '@/features/shop';
import { Badge, Button } from '@/shared/ui';
import { useEquipItem } from '../api';

const TYPE_LABELS: Record<string, string> = {
  SKIN: 'Скін',
  BACKGROUND: 'Фон',
  SOUND: 'Звук',
};

type Props = {
  inventory: InventoryItem;
  shopItem: ShopItem;
};

export function InventoryItemCard({ inventory, shopItem }: Props) {
  const { mutate, isPending } = useEquipItem();

  const handleEquip = () => {
    mutate({ itemId: inventory.itemId, type: shopItem.type, equip: !inventory.equipped });
  };

  return (
    <div className="flex flex-col gap-3 rounded-[var(--radius-lg)] bg-surface p-4 shadow-1">
      {shopItem.type === 'SKIN' && (
        <div className="flex justify-center">
          <PetCat state="happy" outfit={shopItem.previewOutfit ?? 'default'} size="sm" />
        </div>
      )}

      <div className="flex flex-col gap-1.5">
        <div className="flex items-start justify-between gap-2">
          <p className="font-semibold text-sm text-text-primary leading-tight">{shopItem.name}</p>
          {inventory.equipped && <Badge variant="success">Надіто</Badge>}
        </div>

        <div className="flex items-center gap-2">
          <RarityBadge rarity={shopItem.rarity} />
          <span className="text-text-muted text-xs">{TYPE_LABELS[shopItem.type]}</span>
        </div>
      </div>

      <Button
        variant={inventory.equipped ? 'secondary' : 'primary'}
        size="sm"
        loading={isPending}
        disabled={isPending}
        onClick={handleEquip}
        className="w-full"
      >
        {inventory.equipped ? 'Зняти' : 'Надіти'}
      </Button>
    </div>
  );
}
