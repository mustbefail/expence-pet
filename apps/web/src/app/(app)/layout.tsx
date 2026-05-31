'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { useSettleBudgets } from '@/features/budgets/api';
import { useAuth } from '@/shared/auth/auth-provider';
import { AppShell } from '@/shared/layout/app-shell';
import { Spinner } from '@/shared/ui';

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth();
  const router = useRouter();
  const { mutate: settle } = useSettleBudgets();
  const settled = useRef(false);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.replace('/login');
    }
  }, [isAuthenticated, isLoading, router]);

  useEffect(() => {
    if (isAuthenticated && !settled.current) {
      settled.current = true;
      settle();
    }
  }, [isAuthenticated, settle]);

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  if (!isAuthenticated) return null;

  return <AppShell>{children}</AppShell>;
}
