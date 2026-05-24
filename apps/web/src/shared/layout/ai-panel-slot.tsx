'use client';

import { AIPanel } from '@/features/ai';
import { useUiStore } from '@/shared/store/ui-store';

export function AiPanelSlot() {
  const aiPanelVisible = useUiStore((s) => s.aiPanelVisible);

  if (!aiPanelVisible) return null;

  return <AIPanel />;
}
