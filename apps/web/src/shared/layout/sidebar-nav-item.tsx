'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/shared/utils/cn';
import type { NavItem } from './nav-config';

interface SidebarNavItemProps {
  item: NavItem;
}

export function SidebarNavItem({ item }: SidebarNavItemProps) {
  const pathname = usePathname();
  const isActive = item.href === '/' ? pathname === '/' : pathname.startsWith(item.href);
  const Icon = item.icon;

  return (
    <Link
      href={item.href}
      aria-current={isActive ? 'page' : undefined}
      className={cn(
        'flex w-full items-center gap-2.5 rounded-[var(--radius-md)] px-3 py-[9px] font-medium text-sm transition-[background,color] duration-[120ms]',
        isActive
          ? 'bg-[var(--color-accent-soft)] text-[var(--color-accent-fg)] dark:text-[var(--color-accent)]'
          : 'text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-sunken)] hover:text-[var(--color-text-primary)]',
      )}
    >
      <span className="grid shrink-0 place-items-center">
        <Icon size={18} />
      </span>
      <span>{item.label}</span>
      {item.badge != null && (
        <span className="ml-auto grid min-w-[18px] place-items-center rounded-[var(--radius-full)] bg-[var(--color-accent)] px-1 py-0 font-bold text-[10px] text-white">
          {item.badge}
        </span>
      )}
    </Link>
  );
}
