import type { ExpenseImpression } from '@expense-pet/shared';

export const PAGE_SIZE = 20;
export const BIG_EXPENSE_THRESHOLD_PCT = 15;

export const IMPRESSION_LABELS: Record<ExpenseImpression, string> = {
  NEEDED: 'Потрібне',
  IMPULSE: 'Імпульс',
  REWARD: 'Винагорода',
  NEUTRAL: 'Нейтрально',
};
