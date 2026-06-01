'use client';

import { ThemeToggle } from '@/shared/ui';
import { NAV_GROUPS } from './nav-config';
import { SidebarLogo } from './sidebar-logo';
import { SidebarNavItem } from './sidebar-nav-item';
import { SidebarNavSection } from './sidebar-nav-section';
import { SidebarUserPill } from './sidebar-user-pill';

interface SidebarProps {
  userName?: string;
  userEmail?: string;
  open?: boolean;
  onClose?: () => void;
}

export function Sidebar({
  userName = 'Користувач',
  userEmail,
  open = false,
  onClose,
}: SidebarProps) {
  const enabledGroups = NAV_GROUPS.map((group) => ({
    ...group,
    items: group.items.filter((item) => item.enabled),
  })).filter((group) => group.items.length > 0);

  return (
    <nav
      aria-label="Головна навігація"
      className={[
        'flex h-screen w-[240px] shrink-0 flex-col border-[var(--color-border)] border-r bg-[var(--color-bg)] px-3.5 py-5',
        'fixed z-40 transition-transform duration-[280ms] ease-[cubic-bezier(0.4,0,0.2,1)]',
        open ? 'translate-x-0' : '-translate-x-full',
        'lg:static lg:translate-x-0 lg:transition-none',
      ].join(' ')}
    >
      <SidebarLogo />

      <div className="flex flex-col gap-0.5">
        {enabledGroups.map((group) => (
          <div key={group.label ?? 'main'}>
            {group.label && <SidebarNavSection label={group.label} />}
            {group.items.map((item) => (
              <SidebarNavItem key={item.id} item={item} />
            ))}
          </div>
        ))}
      </div>

      <div className="mt-auto flex flex-col gap-2 pt-4">
        <div className="flex items-center justify-between px-1">
          <span className="text-[var(--color-text-muted)] text-xs">Тема</span>
          <ThemeToggle />
        </div>
        <SidebarUserPill name={userName} email={userEmail} />
      </div>

      {onClose && (
        <button
          type="button"
          aria-label="Закрити меню"
          onClick={onClose}
          className="absolute top-4 right-4 flex h-7 w-7 items-center justify-center rounded text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)] lg:hidden"
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path
              d="M2 2l12 12M14 2L2 14"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </svg>
        </button>
      )}
    </nav>
  );
}
