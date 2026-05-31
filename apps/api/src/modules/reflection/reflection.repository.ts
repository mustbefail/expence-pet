import type { ReflectionSentiment } from '@expense-pet/shared';
import type { PrismaClient } from '@/prisma/client';
import { NotFoundError } from '@/shared/errors';

const pendingCheckSelect = {
  id: true,
  expenseId: true,
  dueAt: true,
  expense: {
    select: {
      id: true,
      amount: true,
      description: true,
      date: true,
      category: { select: { id: true, title: true } },
    },
  },
} as const;

export class ReflectionRepository {
  constructor(private prisma: PrismaClient) {}

  async findPendingChecks(userId: string, now: Date) {
    return this.prisma.expenseReflection.findMany({
      where: { dueAt: { lte: now }, answeredAt: null, expense: { userId } },
      orderBy: { dueAt: 'asc' },
      select: pendingCheckSelect,
    });
  }

  async answerCheck(userId: string, checkId: string, sentiment: ReflectionSentiment) {
    const answeredAt = new Date();
    const { count } = await this.prisma.expenseReflection.updateMany({
      where: { id: checkId, expense: { userId }, answeredAt: null },
      data: { sentiment, answeredAt },
    });
    if (count === 0) throw new NotFoundError('Reflection check not found');
    const check = await this.prisma.expenseReflection.findUnique({
      where: { id: checkId },
      select: { id: true, expenseId: true, sentiment: true, dueAt: true, answeredAt: true },
    });
    if (!check) throw new NotFoundError('Reflection check not found');
    return check;
  }
}
