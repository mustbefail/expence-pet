export type AnalyticsTabKey = 'overview' | 'categories' | 'trends';

export const ANALYTICS_TABS: { key: AnalyticsTabKey; label: string }[] = [
  { key: 'overview', label: 'Огляд' },
  { key: 'categories', label: 'Категорії' },
  { key: 'trends', label: 'Тренди' },
];

export const DEFAULT_ANALYTICS_TAB: AnalyticsTabKey = 'overview';

export const ACTIVITY_RANGE_DAYS = 98;

export function currentMonth(): string {
  const now = new Date();
  return `${now.getUTCFullYear()}-${String(now.getUTCMonth() + 1).padStart(2, '0')}`;
}

function toDateKey(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function defaultActivityRange(): { from: string; to: string } {
  const to = new Date();
  const from = new Date(to);
  from.setUTCDate(from.getUTCDate() - (ACTIVITY_RANGE_DAYS - 1));
  return { from: toDateKey(from), to: toDateKey(to) };
}

export const DONUT_COLORS = [
  'var(--color-accent)',
  'var(--color-success)',
  'var(--color-warning)',
  'var(--color-streak)',
  'var(--color-rarity-rare)',
  'var(--color-rarity-epic)',
  'var(--color-text-muted)',
];
