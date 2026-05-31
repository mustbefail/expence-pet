'use client';

import { useState } from 'react';
import { PageHeader } from '@/shared/ui';
import { DEFAULT_REFLECTIONS_TAB, type ReflectionsTabKey } from '../reflections.constants';
import { AdvisorSection } from './advisor-section';
import { InboxSection } from './inbox-section';
import { ReflectionTabs } from './reflection-tabs';

export function ReflectionsPage() {
  const [tab, setTab] = useState<ReflectionsTabKey>(DEFAULT_REFLECTIONS_TAB);

  return (
    <div className="space-y-6">
      <PageHeader title="Рефлексії" />

      <ReflectionTabs active={tab} onChange={setTab} />

      {tab === 'advisor' ? <AdvisorSection /> : <InboxSection />}
    </div>
  );
}
