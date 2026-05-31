import type { AdviceOutcome, AdviceVerdict, ReflectionSentiment } from '@expense-pet/shared';
import type { BadgeVariant } from '@/shared/ui';

export const SENTIMENT_META: Record<ReflectionSentiment, { emoji: string; label: string }> = {
  SATISFIED: { emoji: '😊', label: 'Задоволений' },
  NEUTRAL: { emoji: '😐', label: 'Нейтрально' },
  REGRET: { emoji: '😞', label: 'Шкодую' },
};

export type ReflectionsTabKey = 'advisor' | 'inbox';

export const REFLECTIONS_TABS: { key: ReflectionsTabKey; label: string }[] = [
  { key: 'advisor', label: 'Порадник' },
  { key: 'inbox', label: 'Оцінки' },
];

export const DEFAULT_REFLECTIONS_TAB: ReflectionsTabKey = 'advisor';

export const OUTCOME_LABEL: Record<AdviceOutcome, string> = {
  PENDING: 'Очікує',
  BOUGHT: 'Купив',
  WITHHELD: 'Утримався',
};

export const VERDICT_BADGE_VARIANT: Record<AdviceVerdict, BadgeVariant> = {
  CAUTION: 'warning',
  OK: 'success',
};

export const VERDICT_LABEL: Record<AdviceVerdict, string> = {
  CAUTION: 'Обережно',
  OK: 'Окей',
};
