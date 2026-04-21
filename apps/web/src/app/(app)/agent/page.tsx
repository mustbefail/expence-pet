'use client';

import { type UpdateAgentInput, updateAgentSchema } from '@expense-pet/shared';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useAgent, useUpdateAgent } from '@/features/agent/api';
import { ApiError } from '@/shared/api/api-error';
import { Button, Card, FormField, Input, PageHeader, Select, Spinner } from '@/shared/ui';

const PERSONALITIES = ['SARCASTIC', 'FRIENDLY', 'STRICT', 'NEUTRAL'] as const;
const GENDERS = ['MALE', 'FEMALE', 'NON_BINARY'] as const;
const OUTFITS = ['DEFAULT', 'CASUAL', 'FORMAL', 'SPORTY', 'FUTURISTIC', 'VINTAGE'] as const;

export default function AgentPage() {
  const { data: agent, isLoading } = useAgent();
  const updateAgent = useUpdateAgent();

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<UpdateAgentInput>({
    resolver: zodResolver(updateAgentSchema),
    values: agent ?? undefined,
  });

  const onSubmit = async (data: UpdateAgentInput) => {
    try {
      await updateAgent.mutateAsync(data);
    } catch (err) {
      setError('root', { message: err instanceof ApiError ? err.message : 'Save failed' });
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
      <PageHeader title="My Agent" />
      <Card>
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
          <FormField label="Agent name" error={errors.agentName?.message}>
            <Input placeholder="Give your agent a name" {...register('agentName')} />
          </FormField>

          <FormField label="Personality" error={errors.aiPersonality?.message}>
            <Select {...register('aiPersonality')}>
              {PERSONALITIES.map((p) => (
                <option key={p} value={p}>
                  {p.charAt(0) + p.slice(1).toLowerCase()}
                </option>
              ))}
            </Select>
          </FormField>

          <FormField label="Agent gender" error={errors.agentGender?.message}>
            <Select {...register('agentGender')}>
              {GENDERS.map((g) => (
                <option key={g} value={g}>
                  {g.replace('_', ' ').charAt(0) + g.replace('_', ' ').slice(1).toLowerCase()}
                </option>
              ))}
            </Select>
          </FormField>

          <FormField label="Outfit" error={errors.agentOutfit?.message}>
            <Select {...register('agentOutfit')}>
              {OUTFITS.map((o) => (
                <option key={o} value={o}>
                  {o.charAt(0) + o.slice(1).toLowerCase()}
                </option>
              ))}
            </Select>
          </FormField>

          {errors.root && <p className="text-danger text-sm">{errors.root.message}</p>}

          <Button type="submit" loading={isSubmitting} disabled={!isDirty} className="self-start">
            Save changes
          </Button>
        </form>
      </Card>
    </div>
  );
}
