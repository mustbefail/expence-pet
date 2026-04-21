'use client';

import { BotMessageSquare } from 'lucide-react';
import { useObservations } from '@/features/ai/api';
import { Card, EmptyState, PageHeader, Spinner } from '@/shared/ui';

export default function AiPage() {
  const { data: observations, isLoading } = useObservations();

  return (
    <div className="space-y-6">
      <PageHeader title="AI Insights" />

      {isLoading ? (
        <div className="flex h-64 items-center justify-center">
          <Spinner size="lg" />
        </div>
      ) : !observations?.length ? (
        <EmptyState
          icon={BotMessageSquare}
          title="No insights yet"
          description="Add some expenses and generate AI comments to build insights."
        />
      ) : (
        <div className="space-y-3">
          {observations.map((obs) => (
            <Card key={obs.id} className="flex gap-4">
              <div className="mt-0.5 flex-shrink-0">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-accent/10 text-accent">
                  <BotMessageSquare className="h-4 w-4" />
                </div>
              </div>
              <div className="min-w-0 flex-1">
                <div className="mb-1 flex items-center gap-2">
                  <span className="rounded-full border border-border px-2 py-0.5 font-medium text-ink-2 text-xs">
                    {obs.tag}
                  </span>
                  <span className="text-ink-3 text-xs">weight: {obs.weight.toFixed(1)}</span>
                </div>
                <p className="text-ink-2 text-sm leading-relaxed">{obs.summary}</p>
                <p className="mt-1 text-ink-3 text-xs">
                  {new Date(obs.lastTriggeredAt).toLocaleDateString('uk-UA')}
                </p>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
