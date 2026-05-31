'use client';

import type { UserUpdateInput } from '@expense-pet/shared';
import { userUpdateSchema } from '@expense-pet/shared';
import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useUpdateUser } from '@/features/user/api';
import { ApiError } from '@/shared/api/api-error';
import { Button, Card, FormField, Input, Select } from '@/shared/ui';
import { GENDER_LABELS, GENDER_OPTIONS } from '../profile.constants';

const emptyToUndefined = (value: string) => (value === '' ? undefined : value);

export function AccountSection({ defaultValues }: { defaultValues: UserUpdateInput }) {
  const updateUser = useUpdateUser();
  const [saved, setSaved] = useState(false);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<UserUpdateInput>({
    resolver: zodResolver(userUpdateSchema),
    defaultValues,
  });

  const onSubmit = async (data: UserUpdateInput) => {
    setSaved(false);
    try {
      await updateUser.mutateAsync(data);
      setSaved(true);
    } catch (err) {
      setError('root', { message: err instanceof ApiError ? err.message : 'Не вдалося зберегти' });
    }
  };

  return (
    <Card>
      <h2 className="mb-4 font-semibold text-text-primary">Акаунт</h2>
      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
        <FormField label="Імʼя" error={errors.name?.message}>
          <Input placeholder="Твоє імʼя" {...register('name')} />
        </FormField>
        <FormField label="Email" error={errors.email?.message}>
          <Input type="email" {...register('email')} />
        </FormField>
        <FormField label="Стать" error={errors.gender?.message}>
          <Select {...register('gender', { setValueAs: emptyToUndefined })}>
            <option value="">Не вказувати</option>
            {GENDER_OPTIONS.map((g) => (
              <option key={g} value={g}>
                {GENDER_LABELS[g]}
              </option>
            ))}
          </Select>
        </FormField>
        <FormField label="Дата народження" helper="ММ-ДД-РРРР" error={errors.dob?.message}>
          <Input placeholder="01-31-1990" {...register('dob', { setValueAs: emptyToUndefined })} />
        </FormField>
        {errors.root && <p className="text-danger text-sm">{errors.root.message}</p>}
        {saved && <p className="text-sm text-success">Збережено ✓</p>}
        <Button type="submit" loading={isSubmitting} disabled={!isDirty} className="self-start">
          Зберегти
        </Button>
      </form>
    </Card>
  );
}
