'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { IconChevDown } from '@/shared/ui';
import { cn } from '@/shared/utils/cn';

interface SidebarUserPillProps {
  name: string;
  email?: string;
}

export function SidebarUserPill({ name, email }: SidebarUserPillProps) {
  const pathname = usePathname();
  const isActive = pathname.startsWith('/profile');
  const initial = name.charAt(0).toUpperCase();

  return (
    <Link
      href="/profile"
      aria-current={isActive ? 'page' : undefined}
      className={cn(
        'mt-auto flex items-center gap-2.5 rounded-[var(--radius-md)] border px-2.5 py-2 transition-[background,border-color] duration-[120ms]',
        isActive
          ? 'border-transparent bg-[var(--color-accent-soft)]'
          : 'border-[var(--color-border)] hover:bg-[var(--color-surface-sunken)]',
      )}
    >
      <div
        className="grid size-8 shrink-0 place-items-center rounded-[var(--radius-full)] font-bold text-[13px] text-white"
        style={{ background: 'linear-gradient(135deg, #FF6B35, #FF9F7A)' }}
      >
        {initial}
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate font-semibold text-[13px] text-[var(--color-text-primary)]">
          {name}
        </p>
        {email && <p className="truncate text-[11.5px] text-[var(--color-text-muted)]">{email}</p>}
      </div>
      <IconChevDown size={14} />
    </Link>
  );
}
