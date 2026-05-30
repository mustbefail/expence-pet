'use client';

import { useAIObservations } from '@/features/ai';
import type { ObservationFilter } from '../observations.constants';
import { filterObservations } from '../utils/filter-observations';

export function useObservations(filter: ObservationFilter) {
  const query = useAIObservations();
  const observations = query.data ? filterObservations(query.data, filter) : [];
  return { observations, isLoading: query.isLoading, isError: query.isError };
}
