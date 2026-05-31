import type { CreateExpenseInput, UpdateExpenseInput } from '@expense-pet/shared';
import type { Prisma, PrismaClient } from '@/prisma/client';
import { handlePrismaError } from '@/shared/prisma-error';

const expenseSelect = {
  id: true,
  amount: true,
  description: true,
  date: true,
  impression: true,
  category: { select: { id: true, title: true } },
};

export class ExpensesRepository {
  constructor(private prisma: PrismaClient) {}

  async findUsableCategory(userId: string, categoryId: number) {
    return this.prisma.category.findFirst({
      where: { id: categoryId, OR: [{ userId }, { userId: null }] },
      select: { id: true },
    });
  }

  async findMany(where: Prisma.ExpenseWhereInput, skip: number, take: number) {
    return this.prisma.expense.findMany({
      where,
      select: expenseSelect,
      orderBy: { date: 'desc' },
      skip,
      take,
    });
  }

  async count(where: Prisma.ExpenseWhereInput) {
    return this.prisma.expense.count({ where });
  }

  async findOwned(userId: string, expenseId: string) {
    return this.prisma.expense.findFirst({
      where: { id: expenseId, userId },
      select: expenseSelect,
    });
  }

  async create(userId: string, data: CreateExpenseInput, dueAt: Date) {
    return this.prisma.expense.create({
      data: {
        ...data,
        userId,
        date: new Date(data.date),
        reflection: { create: { dueAt } },
      },
      select: expenseSelect,
    });
  }

  async update(expenseId: string, data: UpdateExpenseInput, dueAt?: Date) {
    if (dueAt !== undefined) {
      const [expense] = await this.prisma
        .$transaction([
          this.prisma.expense.update({
            where: { id: expenseId },
            data: { ...data, date: data.date ? new Date(data.date) : undefined },
            select: expenseSelect,
          }),
          this.prisma.expenseReflection.updateMany({
            where: { expenseId, answeredAt: null },
            data: { dueAt },
          }),
        ])
        .catch(handlePrismaError);
      return expense;
    }

    return this.prisma.expense
      .update({
        where: { id: expenseId },
        data: { ...data, date: data.date ? new Date(data.date) : undefined },
        select: expenseSelect,
      })
      .catch(handlePrismaError);
  }

  async delete(expenseId: string) {
    return this.prisma.expense
      .delete({ where: { id: expenseId }, select: expenseSelect })
      .catch(handlePrismaError);
  }
}
