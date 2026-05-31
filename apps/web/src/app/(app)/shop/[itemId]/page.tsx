'use client';

import { notFound, useParams } from 'next/navigation';
import { ShopItemDetail } from '@/features/shop';
import { useBuyItem, useShopItem, useShopPoints } from '@/features/shop/api';
import { Spinner } from '@/shared/ui';

export default function Page() {
  const { itemId } = useParams<{ itemId: string }>();
  const { data: item, isPending } = useShopItem(itemId);
  const balance = useShopPoints();
  const buyItem = useBuyItem();

  if (isPending) {
    return (
      <div className="flex justify-center py-12">
        <Spinner size="md" />
      </div>
    );
  }

  if (!item) {
    notFound();
  }

  return (
    <ShopItemDetail
      item={item}
      balance={balance}
      onBuy={() => buyItem.mutate(item.id)}
      isBuying={buyItem.isPending}
    />
  );
}
