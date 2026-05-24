'use client';

import { useTheme } from 'next-themes';
import { cn } from '@/shared/utils/cn';

export type Props = { className?: string };

export const ThemeToggle = ({ className }: Props) => {
  const { theme, setTheme } = useTheme();
  const isDark = theme === 'dark';

  return (
    <button
      type="button"
      aria-pressed={isDark}
      aria-label="Перемкнути тему"
      onClick={() => setTheme(isDark ? 'light' : 'dark')}
      className={cn(
        'relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent',
        'transition-colors duration-200 ease-in-out focus-visible:outline-none',
        'focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2',
        isDark ? 'bg-accent' : 'bg-border-strong',
        className,
      )}
    >
      <span
        className={cn(
          'pointer-events-none inline-flex h-5 w-5 items-center justify-center rounded-full bg-surface shadow-1',
          'text-[10px] transition-transform duration-200 ease-in-out',
          isDark ? 'translate-x-5' : 'translate-x-0',
        )}
      >
        {isDark ? '🌙' : '☀️'}
      </span>
    </button>
  );
};
