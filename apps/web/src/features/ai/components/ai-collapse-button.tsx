'use client';

import { useUiStore } from '@/shared/store/ui-store';

export function AICollapseButton() {
  const setAiPanelVisible = useUiStore((s) => s.setAiPanelVisible);

  return (
    <button
      type="button"
      onClick={() => setAiPanelVisible(false)}
      title="Сховати панель"
      aria-label="Сховати AI панель"
      className="flex h-7 w-7 items-center justify-center rounded-[var(--radius-sm)] text-[var(--color-text-muted)] transition-colors hover:bg-[var(--color-surface-sunken)] hover:text-[var(--color-text-primary)]"
    >
      <svg
        width="14"
        height="14"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M9 18l6-6-6-6" />
      </svg>
    </button>
  );
}
