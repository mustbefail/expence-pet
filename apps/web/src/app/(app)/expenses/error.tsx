'use client';

import { EmptyState } from '@/shared/ui';

export default function ExpensesError({ reset }: { error: Error; reset: () => void }) {
  return (
    <EmptyState
      title="Щось пішло не так"
      description="Не вдалося завантажити витрати. Спробуй ще раз."
      action={{ label: 'Спробувати ще раз', onClick: reset }}
    />
  );
}
