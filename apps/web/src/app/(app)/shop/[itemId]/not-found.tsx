import Link from 'next/link';
import { EmptyState } from '@/shared/ui';

export default function ShopItemNotFound() {
  return (
    <div className="space-y-4">
      <EmptyState
        title="Предмет не знайдено"
        description="Цей предмет не існує або був видалений з магазину."
      />
      <div className="flex justify-center">
        <Link href="/shop" className="text-accent text-sm hover:underline">
          ← Повернутися до магазину
        </Link>
      </div>
    </div>
  );
}
