'use client';

import type { AgentConfig, UpdateAgentInput } from '@expense-pet/shared';
import { updateAgentSchema } from '@expense-pet/shared';
import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { ApiError } from '@/shared/api/api-error';
import { Button, Card, FormField, Input, Select } from '@/shared/ui';
import { GENDER_LABELS, GENDER_TO_PET, OUTFIT_TO_PET, PREVIEW_STATE } from '../agent.constants';
import { useUpdateAgent } from '../api';
import { AgentOutfitPicker } from './agent-outfit-picker';
import { AgentPersonalityPicker } from './agent-personality-picker';
import { PetCat } from './pet';

type Gender = AgentConfig['agentGender'];

export function AgentCustomizationForm({ agent }: { agent: AgentConfig }) {
  const updateAgent = useUpdateAgent();
  const [saved, setSaved] = useState(false);

  const {
    register,
    control,
    handleSubmit,
    watch,
    setError,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<UpdateAgentInput>({
    resolver: zodResolver(updateAgentSchema),
    defaultValues: agent,
  });

  const gender = watch('agentGender') ?? agent.agentGender;
  const outfit = watch('agentOutfit') ?? agent.agentOutfit;

  const onSubmit = async (data: UpdateAgentInput) => {
    setSaved(false);
    try {
      await updateAgent.mutateAsync(data);
      setSaved(true);
    } catch (err) {
      setError('root', { message: err instanceof ApiError ? err.message : 'Не вдалося зберегти' });
    }
  };

  return (
    <div className="grid gap-6 md:grid-cols-[200px_1fr]">
      <Card className="flex flex-col items-center justify-center gap-3">
        <PetCat
          state={PREVIEW_STATE}
          gender={GENDER_TO_PET[gender]}
          outfit={OUTFIT_TO_PET[outfit]}
          size={160}
        />
        <p className="text-text-muted text-xs">Живий перегляд</p>
      </Card>

      <Card>
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5">
          <FormField label="Імʼя" error={errors.agentName?.message}>
            <Input placeholder="Назви свого кота" {...register('agentName')} />
          </FormField>

          <FormField label="Характер" error={errors.aiPersonality?.message}>
            <Controller
              control={control}
              name="aiPersonality"
              render={({ field }) => (
                <AgentPersonalityPicker
                  value={field.value ?? agent.aiPersonality}
                  onChange={field.onChange}
                />
              )}
            />
          </FormField>

          <FormField label="Гендер" error={errors.agentGender?.message}>
            <Controller
              control={control}
              name="agentGender"
              render={({ field }) => (
                <Select value={field.value ?? agent.agentGender} onChange={field.onChange}>
                  {(Object.keys(GENDER_LABELS) as Gender[]).map((g) => (
                    <option key={g} value={g}>
                      {GENDER_LABELS[g]}
                    </option>
                  ))}
                </Select>
              )}
            />
          </FormField>

          <FormField label="Образ" error={errors.agentOutfit?.message}>
            <Controller
              control={control}
              name="agentOutfit"
              render={({ field }) => (
                <AgentOutfitPicker
                  value={field.value ?? agent.agentOutfit}
                  onChange={field.onChange}
                />
              )}
            />
          </FormField>

          {errors.root && <p className="text-danger text-sm">{errors.root.message}</p>}
          {saved && <p className="text-sm text-success">Збережено ✓</p>}

          <Button type="submit" loading={isSubmitting} disabled={!isDirty} className="self-start">
            Зберегти
          </Button>
        </form>
      </Card>
    </div>
  );
}
