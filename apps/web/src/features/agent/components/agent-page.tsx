'use client';

import Link from 'next/link';
import { IconEye, PageHeader, Spinner } from '@/shared/ui';
import { useAgent } from '../api';
import { AgentCustomizationForm } from './agent-customization-form';

export function AgentPage() {
  const { data: agent, isLoading } = useAgent();

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  if (!agent) {
    return <p className="text-sm text-text-muted">Не вдалося завантажити налаштування кота.</p>;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Кіт"
        actions={
          <Link
            href="/agent/observations"
            className="inline-flex items-center gap-1.5 text-accent text-sm hover:underline"
          >
            <IconEye size={16} /> Спостереження
          </Link>
        }
      />
      <AgentCustomizationForm agent={agent} />
    </div>
  );
}
