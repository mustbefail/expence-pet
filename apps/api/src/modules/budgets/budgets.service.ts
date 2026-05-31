import type { BudgetSummary, SetBudgetInput, SettleResponse } from '@expense-pet/shared';
import { NotFoundError } from '@/shared/errors';
import { honestyMultiplier, spendMultiplier } from './budgets.constants';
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

  async settleCompletedMonths(userId: string): Promise<SettleResponse> {
    const budgets = await this.repository.list(userId);
    const currentMonth = new Date().toISOString().slice(0, 7);
    const settledMonths = await this.repository.findSettledMonths(userId);

    const settled: Array<{ month: string; points: number }> = [];

    for (const budget of budgets) {
      if (budget.month >= currentMonth) continue;
      if (settledMonths.has(budget.month)) continue;

      const summary = await this.computeSummary(userId, budget.month);
      if (!summary || summary.monthlyPoints <= 0) continue;

      const credited = await this.repository.settleMonthAtomic(
        userId,
        budget.month,
        summary.monthlyPoints,
      );
      if (credited) {
        settled.push({ month: budget.month, points: summary.monthlyPoints });
      }
    }

    const { points: newBalance } = await this.repository.getPoints(userId);
    return { settled, newBalance };
  }

  async computeSummary(userId: string, month: string): Promise<BudgetSummary | null> {
    const budget = await this.repository.findByUserMonth(userId, month);
    if (!budget) return null;

    const { spent, activeDays } = await this.repository.aggregateMonth(userId, month);

    const budgetNum = Number(budget.amount);
    const spentNum = spent ? Number(spent) : 0;

    const currentMonth = new Date().toISOString().slice(0, 7);
    const isFinal = month < currentMonth;

    const [year, mon] = month.split('-').map(Number);
    const fullDays = new Date(Date.UTC(year, mon, 0)).getUTCDate();
    const daysInPeriod = month === currentMonth ? new Date().getUTCDate() : fullDays;

    const spendRatio = budgetNum > 0 ? spentNum / budgetNum : 0;
    const honestyRatio = daysInPeriod > 0 ? activeDays / daysInPeriod : 0;

    const sm = spendMultiplier(spendRatio);
    const hm = honestyMultiplier(honestyRatio);
    const monthlyPoints = Math.round(budgetNum * sm * hm);

    return {
      month,
      budget: budgetNum,
      spent: spentNum,
      activeDays,
      daysInPeriod,
      spendMultiplier: sm,
      honestyMultiplier: hm,
      monthlyPoints,
      isFinal,
    };
  }
}
