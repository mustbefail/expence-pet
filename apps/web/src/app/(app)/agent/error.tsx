'use client';

import { EmptyState } from '@/shared/ui';

export default function AgentError({ reset }: { error: Error; reset: () => void }) {
  return (
    <EmptyState
      title="Щось пішло не так"
      description="Не вдалося завантажити кота. Спробуй ще раз."
      action={{ label: 'Спробувати ще раз', onClick: reset }}
    />
  );
}
