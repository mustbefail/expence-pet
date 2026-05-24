'use client';

import { useEffect } from 'react';
import { Button } from '@/shared/ui';

interface ErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function AppError({ error, reset }: ErrorProps) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 text-center">
      <div className="flex size-14 items-center justify-center rounded-[var(--radius-lg)] bg-[var(--color-danger-soft)]">
        <span className="text-2xl text-[var(--color-danger)]">!</span>
      </div>
      <div className="max-w-sm">
        <p className="font-semibold text-[var(--color-text-primary)]">Щось пішло не так</p>
        <p className="mt-1 text-[var(--color-text-secondary)] text-sm">
          {error.message || 'Сталася неочікувана помилка. Спробуйте ще раз.'}
        </p>
      </div>
      <Button variant="secondary" size="sm" onClick={reset}>
        Спробувати знову
      </Button>
    </div>
  );
}
