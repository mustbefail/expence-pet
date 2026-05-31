'use client';

import type { PendingCheck, ReflectionSentiment } from '@expense-pet/shared';
import { reflectionSentimentOptions } from '@expense-pet/shared';
import { categoryKeyFromTitle } from '@/shared/category/category-config';
import { formatUAH } from '@/shared/format';
import { Card, CategoryIcon } from '@/shared/ui';
import { useAnswerCheck } from '../api';
import { SENTIMENT_META } from '../reflections.constants';

function formatCheckDate(value: string | Date): string {
  return new Date(value).toLocaleDateString('uk-UA', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

type Props = {
  check: PendingCheck;
};

export function PendingCheckCard({ check }: Props) {
  const answerCheck = useAnswerCheck();

  const handleSentiment = (sentiment: ReflectionSentiment) => {
    answerCheck.mutate({ id: check.id, sentiment });
  };

  return (
    <Card className="space-y-4">
      <div className="flex items-center gap-3">
        <CategoryIcon cat={categoryKeyFromTitle(check.expense.category.title)} size={36} />
        <div className="min-w-0 flex-1">
          <p className="font-medium text-sm text-text-primary">{check.expense.category.title}</p>
          {check.expense.description && (
            <p className="truncate text-text-muted text-xs">{check.expense.description}</p>
          )}
        </div>
        <span className="shrink-0 font-medium text-danger text-sm tabular-nums">
          {formatUAH(-Number(check.expense.amount))}
        </span>
      </div>

      <p className="text-text-muted text-xs">{formatCheckDate(check.expense.date)}</p>

      <div>
        <p className="mb-3 font-medium text-sm text-text-secondary">
          Як ти оцінюєш цю покупку зараз?
        </p>
        <div className="flex gap-2">
          {reflectionSentimentOptions.map((sentiment) => {
            const meta = SENTIMENT_META[sentiment];
            return (
              <button
                key={sentiment}
                type="button"
                disabled={answerCheck.isPending}
                onClick={() => handleSentiment(sentiment)}
                className="flex flex-1 flex-col items-center gap-1 rounded-[var(--radius-md)] border border-border bg-surface-sunken px-2 py-3 text-center transition-colors hover:border-border-strong disabled:opacity-50"
              >
                <span className="text-xl">{meta.emoji}</span>
                <span className="text-text-secondary text-xs">{meta.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </Card>
  );
}
