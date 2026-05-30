import type { SetBudgetInput } from '@expense-pet/shared';
import { NotFoundError } from '@/shared/errors';
import type { BudgetsRepository } from './budgets.repository';

export class BudgetsService {
  constructor(private repository: BudgetsRepository) {}

  async list(userId: string) {
    return this.repository.list(userId);
  }

  async getCurrent(userId: string) {
    const month = new Date().toISOString().slice(0, 7);
    return this.repository.findByUserMonth(userId, month);
  }

  async getByMonth(userId: string, month: string) {
    const budget = await this.repository.findByUserMonth(userId, month);
    if (!budget) throw new NotFoundError(`Budget for ${month} not found`);
    return budget;
  }

  async set(userId: string, data: SetBudgetInput) {
    return this.repository.upsert(userId, data);
  }

  async delete(userId: string, month: string) {
    const budget = await this.repository.findByUserMonth(userId, month);
    if (!budget) throw new NotFoundError(`Budget for ${month} not found`);
    return this.repository.delete(userId, month);
  }
}
