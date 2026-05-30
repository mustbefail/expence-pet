export const ACTIVE_WEIGHT_THRESHOLD = 0.5;

export const OBSERVATION_FILTERS = ['all', 'active', 'dormant', 'recent'] as const;

export type ObservationFilter = (typeof OBSERVATION_FILTERS)[number];

export const FILTER_LABELS: Record<ObservationFilter, string> = {
  all: 'Усі',
  active: 'Активні',
  dormant: 'Сплячі',
  recent: 'Нещодавні',
};
