import type { AiObservation } from '@expense-pet/shared';
import { ACTIVE_WEIGHT_THRESHOLD, type ObservationFilter } from '../observations.constants';

const byWeightDesc = (a: AiObservation, b: AiObservation) => b.weight - a.weight;
const byRecent = (a: AiObservation, b: AiObservation) =>
  new Date(b.lastTriggeredAt).getTime() - new Date(a.lastTriggeredAt).getTime();

const STRATEGIES: Record<ObservationFilter, (list: AiObservation[]) => AiObservation[]> = {
  all: (list) => [...list].sort(byWeightDesc),
  active: (list) => list.filter((o) => o.weight >= ACTIVE_WEIGHT_THRESHOLD).sort(byWeightDesc),
  dormant: (list) => list.filter((o) => o.weight < ACTIVE_WEIGHT_THRESHOLD).sort(byWeightDesc),
  recent: (list) => [...list].sort(byRecent),
};

export function filterObservations(
  observations: AiObservation[],
  filter: ObservationFilter,
): AiObservation[] {
  return STRATEGIES[filter](observations);
}
