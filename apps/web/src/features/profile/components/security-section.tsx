'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useDeleteAccount } from '@/features/user/api';
import { useAuth } from '@/shared/auth/auth-provider';
import { Button, Card, Dialog } from '@/shared/ui';

export function SecuritySection() {
  const { logout } = useAuth();
  const router = useRouter();
  const deleteAccount = useDeleteAccount();
  const [confirmDelete, setConfirmDelete] = useState(false);

  const onLogout = async () => {
    await logout();
    router.replace('/login');
  };

  const onDelete = async () => {
    try {
      await deleteAccount.mutateAsync();
      await logout();
      router.replace('/login');
    } catch {
      setConfirmDelete(false);
    }
  };

  return (
    <Card>
      <h2 className="mb-3 font-semibold text-text-primary">Безпека</h2>
      <div className="flex flex-col gap-3 sm:flex-row">
        <Button variant="secondary" onClick={onLogout} className="flex-1">
          Вийти
        </Button>
        <Button variant="danger" onClick={() => setConfirmDelete(true)} className="flex-1">
          Видалити акаунт
        </Button>
      </div>

      <Dialog
        open={confirmDelete}
        title="Видалити акаунт?"
        description="Усі дані — витрати, категорії, бюджети — буде видалено назавжди. Це не можна скасувати."
        confirmLabel="Видалити акаунт"
        cancelLabel="Скасувати"
        confirmVariant="danger"
        onConfirm={onDelete}
        onCancel={() => setConfirmDelete(false)}
        loading={deleteAccount.isPending}
      />
    </Card>
  );
}
