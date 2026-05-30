/**
 * Client-side taxonomy for expense categories.
 * CategoryKey is a UI display identifier — separate from the runtime Category entity
 * in @expense-pet/shared which represents a user-defined DB record {id, title, ...}.
 */
export type CategoryKey =
  | 'food'
  | 'transport'
  | 'entertainment'
  | 'shopping'
  | 'utilities'
  | 'health'
  | 'other';

export type CategoryMeta = {
  label: string;
  bg: string;
  fg: string;
  emoji: string;
  path: string;
};

export const CATEGORY_META: Record<CategoryKey, CategoryMeta> = {
  food: {
    label: 'Їжа',
    bg: '#FEEFE5',
    fg: '#C2410C',
    emoji: '🍔',
    path: 'M12 3a9 9 0 019 9H3a9 9 0 019-9zM3 15h18l-1 3a2 2 0 01-2 1H6a2 2 0 01-2-1l-1-3z',
  },
  transport: {
    label: 'Транспорт',
    bg: '#DCE9FE',
    fg: '#1E40AF',
    emoji: '🚌',
    path: 'M5 17h14M5 17V7a2 2 0 012-2h10a2 2 0 012 2v10M5 17h2v3H5v-3zM17 17h2v3h-2v-3z M7 11h10',
  },
  entertainment: {
    label: 'Розваги',
    bg: '#FDE7F4',
    fg: '#9D174D',
    emoji: '🎬',
    path: 'M2 8l20 0M2 16l20 0M6 4l0 16M18 4l0 16M2 4h20v16H2z',
  },
  shopping: {
    label: 'Шопінг',
    bg: '#ECE9FF',
    fg: '#5B21B6',
    emoji: '🛍',
    path: 'M5 7l14 0 1 14H4L5 7zM9 7V5a3 3 0 016 0v2',
  },
  utilities: {
    label: 'Комуналка',
    bg: '#E0F2FE',
    fg: '#075985',
    emoji: '⚡',
    path: 'M13 2L4 14h7l-1 8 9-12h-7l1-8z',
  },
  health: {
    label: "Здоров'я",
    bg: '#DCFCE7',
    fg: '#166534',
    emoji: '💊',
    path: 'M12 5v14M5 12h14',
  },
  other: {
    label: 'Інше',
    bg: '#F1F5F9',
    fg: '#334155',
    emoji: '•••',
    path: 'M12 6h.01M12 12h.01M12 18h.01',
  },
};

const KEY_BY_TITLE: Record<string, CategoryKey> = {
  Продукти: 'food',
  'Кафе та ресторани': 'food',
  Їжа: 'food',
  Транспорт: 'transport',
  Розваги: 'entertainment',
  Подорожі: 'entertainment',
  "Здоров'я та аптека": 'health',
  "Здоров'я": 'health',
  'Одяг та взуття': 'shopping',
  Подарунки: 'shopping',
  Шопінг: 'shopping',
  'Комунальні послуги': 'utilities',
  "Зв'язок та інтернет": 'utilities',
  Комуналка: 'utilities',
  Освіта: 'other',
  Інше: 'other',
};

export function categoryKeyFromTitle(title: string): CategoryKey {
  return KEY_BY_TITLE[title] ?? 'other';
}
