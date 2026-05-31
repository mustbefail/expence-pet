import type { ReflectionSentiment } from '@expense-pet/shared';

export const SENTIMENT_META: Record<ReflectionSentiment, { emoji: string; label: string }> = {
  SATISFIED: { emoji: '😊', label: 'Задоволений' },
  NEUTRAL: { emoji: '😐', label: 'Нейтрально' },
  REGRET: { emoji: '😞', label: 'Шкодую' },
};
