import type {
  CreateExpenseInput,
  ListExpensesQuery,
  UpdateExpenseInput,
} from '@expense-pet/shared';
import { computeReflectionDueAt } from '@/modules/reflection/reflection.constants';
import type { Prisma } from '@/prisma/client';
import { NotFoundError } from '@/shared/errors';
import { paginate } from '@/shared/pagination';
import { nextMonth } from '@/shared/utils';
import type { ExpensesRepository } from './expenses.repository';

export class ExpensesService {
  constructor(private repository: ExpensesRepository) {}

  private async assertCategoryUsable(userId: string, categoryId: number) {
    const usable = await this.repository.findUsableCategory(userId, categoryId);
    if (!usable) throw new NotFoundError('Category not found or you do not have access to it');
  }

  async list(userId: string, query: ListExpensesQuery) {
    const { month, categoriesId, page = 1, limit = 20 } = query;
    const where: Prisma.ExpenseWhereInput = {
      userId,
      ...(categoriesId?.length && { categoryId: { in: categoriesId } }),
      ...(month && {
        date: {
          gte: new Date(`${month}-01`),
          lt: new Date(nextMonth(month)),
        },
      }),
    };

    const [items, total] = await Promise.all([
      this.repository.findMany(where, (page - 1) * limit, limit),
      this.repository.count(where),
    ]);

    const { data: expenses, pagination } = paginate(items, total, query);

    return { expenses, pagination };
  }

  async getById(userId: string, expenseId: string) {
    const expense = await this.repository.findOwned(userId, expenseId);
    if (!expense) throw new NotFoundError('Expense not found');
    return expense;
  }

  async create(userId: string, data: CreateExpenseInput) {
    await this.assertCategoryUsable(userId, data.categoryId);
    const dueAt = computeReflectionDueAt(new Date(data.date));
    return this.repository.create(userId, data, dueAt);
  }

  async update(userId: string, expenseId: string, data: UpdateExpenseInput) {
    await this.getById(userId, expenseId);

    if (data.categoryId) {
      await this.assertCategoryUsable(userId, data.categoryId);
    }

    const dueAt = data.date ? computeReflectionDueAt(new Date(data.date)) : undefined;
    return this.repository.update(expenseId, data, dueAt);
  }

  async delete(userId: string, expenseId: string) {
    await this.getById(userId, expenseId);
    return this.repository.delete(expenseId);
  }
}
