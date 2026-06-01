'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useUiStore } from '@/shared/store/ui-store';
import { AiPanelSlot } from './ai-panel-slot';
import { Sidebar } from './sidebar';

interface AppShellProps {
  children: React.ReactNode;
  userName?: string;
  userEmail?: string;
}

export function AppShell({ children, userName, userEmail }: AppShellProps) {
  const aiPanelVisible = useUiStore((s) => s.aiPanelVisible);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const pathname = usePathname();

  // biome-ignore lint/correctness/useExhaustiveDependencies: pathname change is the trigger; setDrawerOpen is stable
  useEffect(() => {
    setDrawerOpen(false);
  }, [pathname]);

  return (
    <div
      className={[
        'grid min-h-screen grid-cols-1',
        aiPanelVisible
          ? 'lg:grid-cols-[240px_minmax(0,1fr)_360px]'
          : 'lg:grid-cols-[240px_minmax(0,1fr)_0px]',
        'transition-[grid-template-columns] duration-[280ms] ease-[cubic-bezier(0.4,0,0.2,1)]',
      ].join(' ')}
    >
      <a
        href="#content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:rounded focus:bg-[var(--color-accent)] focus:px-4 focus:py-2 focus:text-sm focus:text-white"
      >
        Перейти до змісту
      </a>

      <button
        type="button"
        aria-label="Відкрити меню"
        aria-expanded={drawerOpen}
        onClick={() => setDrawerOpen(true)}
        className="fixed top-4 left-4 z-40 flex h-9 w-9 items-center justify-center rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface)] shadow-[var(--shadow-1)] lg:hidden"
      >
        <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
          <rect y="3" width="18" height="1.5" rx="0.75" fill="currentColor" />
          <rect y="8.25" width="18" height="1.5" rx="0.75" fill="currentColor" />
          <rect y="13.5" width="18" height="1.5" rx="0.75" fill="currentColor" />
        </svg>
      </button>

      {drawerOpen && (
        <div
          aria-hidden="true"
          onClick={() => setDrawerOpen(false)}
          className="fixed inset-0 z-30 bg-black/40 lg:hidden"
        />
      )}

      <Sidebar
        userName={userName}
        userEmail={userEmail}
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
      />

      <main
        id="content"
        tabIndex={-1}
        className="mx-auto w-full max-w-[920px] px-9 py-7 pb-20 outline-none"
      >
        {children}
      </main>

      <div
        className={[
          'hidden overflow-hidden lg:block',
          'transition-opacity duration-[200ms]',
          aiPanelVisible ? 'opacity-100' : 'opacity-0',
        ].join(' ')}
      >
        {aiPanelVisible && <AiPanelSlot />}
      </div>
    </div>
  );
}
