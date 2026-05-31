import type { AdviceOutcome, AdviceVerdict } from '@expense-pet/shared';
import type { Prisma, PrismaClient } from '@/prisma/client';
import { handlePrismaError } from '@/shared/prisma-error';

const adviceSelect = {
  id: true,
  amount: true,
  categoryId: true,
  description: true,
  adviceText: true,
  verdict: true,
  outcome: true,
  createdAt: true,
  resolvedAt: true,
} as const;

export class AdviceRepository {
  constructor(private prisma: PrismaClient) {}

  async findUsableCategory(userId: string, categoryId: number) {
    return this.prisma.category.findFirst({
      where: { id: categoryId, OR: [{ userId }, { userId: null }] },
      select: { id: true, title: true },
    });
  }

  async findUserPersona(userId: string) {
    return this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        name: true,
        currency: true,
        aiPersonality: true,
        agentName: true,
        agentGender: true,
      },
    });
  }

  async createAdvice(
    userId: string,
    data: {
      amount: number;
      categoryId: number;
      description: string | null;
      adviceText: string;
      verdict: AdviceVerdict;
    },
  ) {
    return this.prisma.purchaseAdvice.create({
      data: {
        userId,
        amount: data.amount,
        categoryId: data.categoryId,
        description: data.description,
        adviceText: data.adviceText,
        verdict: data.verdict,
        outcome: 'PENDING',
      },
      select: adviceSelect,
    });
  }

  async findAdviceOwned(userId: string, adviceId: string) {
    return this.prisma.purchaseAdvice.findFirst({
      where: { id: adviceId, userId },
    });
  }

  async findOwnedExpense(userId: string, expenseId: string) {
    return this.prisma.expense.findFirst({
      where: { id: expenseId, userId },
      select: { id: true },
    });
  }

  async updateOutcome(
    adviceId: string,
    data: { outcome: AdviceOutcome; linkedExpenseId: string | null; resolvedAt: Date },
  ) {
    return this.prisma.purchaseAdvice
      .update({
        where: { id: adviceId },
        data: {
          outcome: data.outcome,
          linkedExpenseId: data.linkedExpenseId,
          resolvedAt: data.resolvedAt,
        },
        select: adviceSelect,
      })
      .catch(handlePrismaError);
  }

  async listByUser(userId: string) {
    return this.prisma.purchaseAdvice.findMany({
      where: { userId },
      select: adviceSelect,
      orderBy: { createdAt: 'desc' },
    });
  }

  async withheldSum(userId: string): Promise<Prisma.Decimal | null> {
    const result = await this.prisma.purchaseAdvice.aggregate({
      where: { userId, outcome: 'WITHHELD' },
      _sum: { amount: true },
    });
    return result._sum.amount;
  }
}
