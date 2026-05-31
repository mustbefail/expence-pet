'use client';

import { EmptyState } from '@/shared/ui';

export default function ShopItemError({ reset }: { error: Error; reset: () => void }) {
  return (
    <EmptyState
      title="Щось пішло не так"
      description="Не вдалося завантажити предмет. Спробуй ще раз."
      action={{ label: 'Спробувати ще раз', onClick: reset }}
    />
  );
}
