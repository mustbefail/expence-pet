'use client';

import { type UserUpdateInput, userUpdateSchema } from '@expense-pet/shared';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useDeleteAccount, useUpdateUser, useUser } from '@/features/user/api';
import { ApiError } from '@/shared/api/api-error';
import { useAuth } from '@/shared/auth/auth-provider';
import { Button, Card, Dialog, FormField, Input, PageHeader, Select, Spinner } from '@/shared/ui';

const GENDER_OPTIONS = ['MALE', 'FEMALE', 'ANY'] as const;

export default function ProfilePage() {
  const { data: user, isLoading } = useUser();
  const updateUser = useUpdateUser();
  const deleteAccount = useDeleteAccount();
  const { logout } = useAuth();
  const router = useRouter();
  const [confirmDelete, setConfirmDelete] = useState(false);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<UserUpdateInput>({
    resolver: zodResolver(userUpdateSchema),
    values: user
      ? {
          name: user.name,
          email: user.email,
          currency: user.currency,
          gender: (user.gender as (typeof GENDER_OPTIONS)[number]) ?? undefined,
        }
      : undefined,
  });

  const onSubmit = async (data: UserUpdateInput) => {
    try {
      await updateUser.mutateAsync(data);
    } catch (err) {
      setError('root', { message: err instanceof ApiError ? err.message : 'Save failed' });
    }
  };

  const onDeleteAccount = async () => {
    try {
      await deleteAccount.mutateAsync();
      await logout();
      router.replace('/login');
    } catch {
      setConfirmDelete(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div className="max-w-lg space-y-6">
      <PageHeader title="Profile" />

      <Card>
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
          <FormField label="Name" error={errors.name?.message}>
            <Input placeholder="Your name" {...register('name')} />
          </FormField>
          <FormField label="Email" error={errors.email?.message}>
            <Input type="email" {...register('email')} />
          </FormField>
          <FormField label="Currency" error={errors.currency?.message}>
            <Input placeholder="UAH" {...register('currency')} />
          </FormField>
          <FormField label="Gender" error={errors.gender?.message}>
            <Select {...register('gender')}>
              <option value="">Prefer not to say</option>
              {GENDER_OPTIONS.map((g) => (
                <option key={g} value={g}>
                  {g.charAt(0) + g.slice(1).toLowerCase()}
                </option>
              ))}
            </Select>
          </FormField>
          <FormField label="Date of birth" error={errors.dob?.message}>
            <Input placeholder="MM-DD-YYYY" {...register('dob')} />
          </FormField>
          {errors.root && <p className="text-danger text-sm">{errors.root.message}</p>}
          <Button type="submit" loading={isSubmitting} disabled={!isDirty} className="self-start">
            Save changes
          </Button>
        </form>
      </Card>

      <Card>
        <h2 className="mb-3 font-semibold text-ink-1">Account</h2>
        <div className="space-y-3">
          <Button
            variant="secondary"
            onClick={async () => {
              await logout();
              router.replace('/login');
            }}
            className="w-full"
          >
            Log out
          </Button>
          <Button variant="danger" onClick={() => setConfirmDelete(true)} className="w-full">
            Delete account
          </Button>
        </div>
      </Card>

      <Dialog
        open={confirmDelete}
        title="Delete account?"
        description="All your data including expenses, categories, and budgets will be permanently deleted. This cannot be undone."
        confirmLabel="Delete my account"
        confirmVariant="danger"
        onConfirm={onDeleteAccount}
        onCancel={() => setConfirmDelete(false)}
        loading={deleteAccount.isPending}
      />
    </div>
  );
}
