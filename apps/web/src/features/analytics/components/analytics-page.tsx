'use client';

import type { ReactNode } from 'react';
import { useState } from 'react';
import { PageHeader } from '@/shared/ui';
import { type AnalyticsTabKey, DEFAULT_ANALYTICS_TAB } from '../analytics.constants';
import { AnalyticsTabs } from './analytics-tabs';
import { CategoriesSection } from './categories-section';
import { ExportSection } from './export-section';
import { OverviewSection } from './overview-section';
import { RegretSection } from './regret-section';
import { TrendsSection } from './trends-section';

const SECTIONS: Record<AnalyticsTabKey, () => ReactNode> = {
  overview: () => <OverviewSection />,
  categories: () => <CategoriesSection />,
  trends: () => <TrendsSection />,
  regret: () => <RegretSection />,
};

export function AnalyticsPage() {
  const [tab, setTab] = useState<AnalyticsTabKey>(DEFAULT_ANALYTICS_TAB);

  return (
    <div className="space-y-6">
      <PageHeader title="Аналітика" />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <AnalyticsTabs active={tab} onChange={setTab} />
        <ExportSection />
      </div>

      {SECTIONS[tab]()}
    </div>
  );
}
