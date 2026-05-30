import type { AiObservation } from '@expense-pet/shared';
import { ObservationItem } from './observation-item';

export function ObservationList({ observations }: { observations: AiObservation[] }) {
  return (
    <ul className="divide-y divide-border">
      {observations.map((observation) => (
        <ObservationItem key={observation.id} observation={observation} />
      ))}
    </ul>
  );
}
