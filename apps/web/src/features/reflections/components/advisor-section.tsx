'use client';

import { type CreateAdviceInput, createAdviceSchema } from '@expense-pet/shared';
import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useCategories } from '@/features/categories/api';
import { categoryKeyFromTitle } from '@/shared/category/category-config';
import { formatUAH } from '@/shared/format';
import {
  Badge,
  Button,
  Card,
  CategoryIcon,
  EmptyState,
  FormField,
  Input,
  Select,
  Spinner,
} from '@/shared/ui';
import { useAdviceLog, useCreateAdvice, useResolveAdviceOutcome } from '../api';
import { OUTCOME_LABEL, VERDICT_BADGE_VARIANT, VERDICT_LABEL } from '../reflections.constants';

type AdviceReply = {
  id: string;
  adviceText: string;
  verdict: 'CAUTION' | 'OK';
};

export function AdvisorSection() {
  const [reply, setReply] = useState<AdviceReply | null>(null);

  const { data: categories = [] } = useCategories();
  const createAdvice = useCreateAdvice();
  const resolveOutcome = useResolveAdviceOutcome();
  const { data: log, isLoading: logLoading } = useAdviceLog();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CreateAdviceInput>({
    resolver: zodResolver(createAdviceSchema),
  });

  const onSubmit = (data: CreateAdviceInput) => {
    createAdvice.mutate(data, {
      onSuccess: (res) => {
        setReply({ id: res.id, adviceText: res.adviceText, verdict: res.verdict });
        reset();
      },
    });
  };

  const handleResolve = (outcome: 'BOUGHT' | 'WITHHELD') => {
    if (!reply) return;
    resolveOutcome.mutate({ id: reply.id, outcome }, { onSuccess: () => setReply(null) });
  };

  const categoryMap = Object.fromEntries(categories.map((c) => [c.id, c.title]));

  return (
    <div className="space-y-6">
      <Card className="space-y-4">
        <p className="font-semibold text-text-primary">Порадитися з компаньйоном</p>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <FormField label="Сума" htmlFor="advice-amount" required error={errors.amount?.message}>
            <Input
              id="advice-amount"
              type="number"
              step="0.01"
              min="0.01"
              placeholder="0,00"
              error={!!errors.amount}
              {...register('amount', { valueAsNumber: true })}
            />
          </FormField>

          <FormField
            label="Категорія"
            htmlFor="advice-category"
            required
            error={errors.categoryId?.message}
          >
            <Select
              id="advice-category"
              error={!!errors.categoryId}
              {...register('categoryId', { valueAsNumber: true })}
            >
              <option value="">Оберіть категорію</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.title}
                </option>
              ))}
            </Select>
          </FormField>

          <FormField label="Опис" htmlFor="advice-description" error={errors.description?.message}>
            <Input
              id="advice-description"
              type="text"
              placeholder="Навіщо це купити?"
              error={!!errors.description}
              {...register('description')}
            />
          </FormField>

          <Button
            type="submit"
            loading={createAdvice.isPending}
            disabled={createAdvice.isPending}
            className="w-full"
          >
            Порадитися
          </Button>
        </form>
      </Card>

      {reply && (
        <Card className="space-y-4">
          <div className="flex items-start gap-3">
            <div className="min-w-0 flex-1">
              <div className="mb-1 flex items-center gap-2">
                <p className="font-semibold text-sm text-text-primary">Порада компаньйона</p>
                <Badge variant={VERDICT_BADGE_VARIANT[reply.verdict]}>
                  {VERDICT_LABEL[reply.verdict]}
                </Badge>
              </div>
              <p className="text-sm text-text-secondary">{reply.adviceText}</p>
            </div>
          </div>

          <div className="flex gap-2">
            <Button
              variant="secondary"
              size="sm"
              loading={resolveOutcome.isPending}
              disabled={resolveOutcome.isPending}
              onClick={() => handleResolve('BOUGHT')}
              className="flex-1"
            >
              Купив
            </Button>
            <Button
              variant="primary"
              size="sm"
              loading={resolveOutcome.isPending}
              disabled={resolveOutcome.isPending}
              onClick={() => handleResolve('WITHHELD')}
              className="flex-1"
            >
              Утримався
            </Button>
          </div>
        </Card>
      )}

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <p className="font-semibold text-text-primary">Журнал рішень</p>
          {log && (
            <p className="text-sm text-text-muted">
              Утримано: {formatUAH(Number(log.withheldTotal))}
            </p>
          )}
        </div>

        {logLoading && (
          <div className="flex h-24 items-center justify-center">
            <Spinner size="md" />
          </div>
        )}

        {!logLoading && log?.advices.length === 0 && (
          <EmptyState
            title="Журнал порожній"
            description="Тут зʼявляться твої рішення після звернення до компаньйона."
          />
        )}

        {!logLoading && log && log.advices.length > 0 && (
          <div className="space-y-2">
            {log.advices.map((advice) => {
              const categoryTitle = categoryMap[advice.categoryId] ?? 'Категорія';
              return (
                <Card key={advice.id} className="flex items-center gap-3 py-3">
                  <CategoryIcon cat={categoryKeyFromTitle(categoryTitle)} size={32} />
                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-sm text-text-primary">{categoryTitle}</p>
                    {advice.description && (
                      <p className="truncate text-text-muted text-xs">{advice.description}</p>
                    )}
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-1">
                    <span className="font-medium text-sm text-text-primary tabular-nums">
                      {formatUAH(Number(advice.amount))}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <Badge variant={VERDICT_BADGE_VARIANT[advice.verdict]}>
                        {VERDICT_LABEL[advice.verdict]}
                      </Badge>
                      <Badge variant="neutral">{OUTCOME_LABEL[advice.outcome]}</Badge>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
