'use client';

import type { UserUpdateInput } from '@expense-pet/shared';
import { useUser } from '@/features/user/api';
import { PageHeader, Spinner } from '@/shared/ui';
import { AccountSection } from './account-section';
import { NotificationsSection } from './notifications-section';
import { PreferencesSection } from './preferences-section';
import { SecuritySection } from './security-section';

function toGender(value: string | null): UserUpdateInput['gender'] {
  return value === 'MALE' || value === 'FEMALE' || value === 'ANY' ? value : undefined;
}

export function ProfilePage() {
  const { data: user, isLoading } = useUser();

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  if (!user) {
    return <p className="text-sm text-text-muted">Не вдалося завантажити профіль.</p>;
  }

  return (
    <div className="max-w-lg space-y-6">
      <PageHeader title="Профіль" />
      <AccountSection
        defaultValues={{
          name: user.name,
          email: user.email,
          gender: toGender(user.gender),
          dob: user.dob ?? undefined,
        }}
      />
      <PreferencesSection currency={user.currency} />
      <NotificationsSection />
      <SecuritySection />
    </div>
  );
}
