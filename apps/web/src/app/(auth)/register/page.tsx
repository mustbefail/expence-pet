'use client';

import { type RegisterInput, registerSchema } from '@expense-pet/shared';
import { zodResolver } from '@hookform/resolvers/zod';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { ApiError } from '@/shared/api/api-error';
import { useAuth } from '@/shared/auth/auth-provider';
import { Button, Card, FormField, Input } from '@/shared/ui';

export default function RegisterPage() {
  const { register: registerUser } = useAuth();
  const router = useRouter();

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<RegisterInput>({ resolver: zodResolver(registerSchema), mode: 'onTouched' });

  const onSubmit = async (data: RegisterInput) => {
    try {
      await registerUser(data.email, data.password);
      router.replace('/');
    } catch (err) {
      setError('root', {
        message: err instanceof ApiError ? err.message : 'Registration failed',
      });
    }
  };

  return (
    <Card>
      <h2 className="mb-5 font-semibold text-ink-1 text-xl">Create account</h2>
      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
        <FormField label="Email" error={errors.email?.message} required>
          <Input
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            error={!!errors.email}
            {...register('email')}
          />
        </FormField>
        <FormField
          label="Password"
          error={errors.password?.message}
          helper="Min 8 characters"
          required
        >
          <Input
            type="password"
            autoComplete="new-password"
            placeholder="••••••••"
            error={!!errors.password}
            {...register('password')}
          />
        </FormField>
        {errors.root && (
          <p role="alert" className="text-danger text-sm">
            {errors.root.message}
          </p>
        )}
        <Button type="submit" loading={isSubmitting} className="mt-2 w-full">
          Create account
        </Button>
      </form>
      <p className="mt-4 text-center text-ink-3 text-sm">
        Already have an account?{' '}
        <Link href="/login" className="text-accent hover:underline">
          Sign in
        </Link>
      </p>
    </Card>
  );
}
