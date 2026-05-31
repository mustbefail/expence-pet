import type { ReflectionSentiment } from '@expense-pet/shared';
import type { ReflectionRepository } from './reflection.repository';

export class ReflectionService {
  constructor(private repository: ReflectionRepository) {}

  async pendingChecks(userId: string) {
    return this.repository.findPendingChecks(userId, new Date());
  }

  async answer(userId: string, checkId: string, sentiment: ReflectionSentiment) {
    return this.repository.answerCheck(userId, checkId, sentiment);
  }
}
