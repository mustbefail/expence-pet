export const CURRENCY_OPTIONS = ['UAH', 'USD', 'EUR'] as const;

export const GENDER_OPTIONS = ['MALE', 'FEMALE', 'ANY'] as const;

export const GENDER_LABELS: Record<(typeof GENDER_OPTIONS)[number], string> = {
  MALE: 'Чоловіча',
  FEMALE: 'Жіноча',
  ANY: 'Інша',
};
