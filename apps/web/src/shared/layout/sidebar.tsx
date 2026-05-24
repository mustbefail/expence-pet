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
}

export function Sidebar({ userName = 'Користувач', userEmail }: SidebarProps) {
  const enabledGroups = NAV_GROUPS.map((group) => ({
    ...group,
    items: group.items.filter((item) => item.enabled),
  })).filter((group) => group.items.length > 0);

  return (
    <nav
      aria-label="Головна навігація"
      className="flex h-screen w-[240px] shrink-0 flex-col border-[var(--color-border)] border-r bg-[var(--color-bg)] px-3.5 py-5"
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
    </nav>
  );
}
