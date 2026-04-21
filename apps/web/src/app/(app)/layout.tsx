'use client';

import { clsx } from 'clsx';
import {
  BotMessageSquare,
  LayoutDashboard,
  LogOut,
  Menu,
  PiggyBank,
  Settings,
  ShoppingCart,
  Tag,
  User,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useAuth } from '@/shared/auth/auth-provider';
import { Spinner } from '@/shared/ui';

const navItems = [
  { href: '/', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/expenses', label: 'Expenses', icon: ShoppingCart },
  { href: '/categories', label: 'Categories', icon: Tag },
  { href: '/budgets', label: 'Budgets', icon: PiggyBank },
  { href: '/ai', label: 'AI Insights', icon: BotMessageSquare },
  { href: '/agent', label: 'My Agent', icon: Settings },
  { href: '/profile', label: 'Profile', icon: User },
];

function NavLink({
  href,
  label,
  icon: Icon,
  active,
  onClick,
}: {
  href: string;
  label: string;
  icon: React.ElementType;
  active: boolean;
  onClick?: () => void;
}) {
  return (
    <Link
      href={href}
      onClick={onClick}
      className={clsx(
        'flex items-center gap-3 rounded-md px-3 py-2 font-medium text-sm transition-colors',
        active ? 'bg-accent text-white' : 'text-ink-2 hover:bg-bg hover:text-ink-1',
      )}
    >
      <Icon className="h-4 w-4 flex-shrink-0" />
      {label}
    </Link>
  );
}

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.replace('/login');
    }
  }, [isAuthenticated, isLoading, router]);

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  if (!isAuthenticated) return null;

  const handleLogout = async () => {
    await logout();
    router.replace('/login');
  };

  const sidebar = (
    <nav className="flex h-full flex-col gap-1 px-2 py-4">
      <div className="mb-4 px-3">
        <span className="font-bold text-ink-1 text-lg">🐾 Expense Pet</span>
      </div>
      <div className="flex-1 space-y-0.5">
        {navItems.map((item) => (
          <NavLink
            key={item.href}
            {...item}
            active={item.href === '/' ? pathname === '/' : pathname.startsWith(item.href)}
            onClick={() => setSidebarOpen(false)}
          />
        ))}
      </div>
      <button
        type="button"
        onClick={handleLogout}
        className="flex items-center gap-3 rounded-md px-3 py-2 font-medium text-ink-2 text-sm transition-colors hover:bg-bg hover:text-danger"
      >
        <LogOut className="h-4 w-4" />
        Log out
      </button>
    </nav>
  );

  return (
    <div className="flex min-h-screen bg-bg">
      {/* Desktop sidebar */}
      <aside className="hidden w-56 flex-shrink-0 border-border border-r bg-surface lg:block">
        {sidebar}
      </aside>

      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <button
            type="button"
            aria-label="Close menu"
            className="absolute inset-0 bg-black/40"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="absolute top-0 left-0 h-full w-56 border-border border-r bg-surface">
            {sidebar}
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Mobile top bar */}
        <header className="flex items-center gap-3 border-border border-b bg-surface px-4 py-3 lg:hidden">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="rounded-md p-1 text-ink-2 hover:bg-bg"
            aria-label="Open menu"
          >
            <Menu className="h-5 w-5" />
          </button>
          <span className="font-semibold text-ink-1">🐾 Expense Pet</span>
        </header>

        <main className="flex-1 p-6">{children}</main>
      </div>
    </div>
  );
}
