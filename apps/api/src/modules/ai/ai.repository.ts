import type { PrismaClient } from '@/prisma/client';
import {
  ACTIVE_OBSERVATIONS_LIMIT,
  DORMANT_WEIGHT_THRESHOLD,
  INITIAL_OBSERVATION_WEIGHT,
  MAX_OBSERVATION_WEIGHT,
  OBSERVATION_WEIGHT_BOOST,
  ONE_DAY_MS,
  WEIGHT_DECAY_K,
} from './ai.constants';

export class AiRepository {
  constructor(private prisma: PrismaClient) {}

  async findObservationsByTags(userId: string, tags: string[]) {
    if (!tags.length) return [];
    return this.prisma.aiObservation.findMany({
      where: { userId, tag: { in: tags } },
      orderBy: { weight: 'desc' },
    });
  }

  async upsertObservation(
    userId: string,
    tag: string,
    summary: string,
    action: 'create' | 'update',
  ) {
    const existing = await this.prisma.aiObservation.findFirst({ where: { userId, tag } });

    if (existing) {
      const restoredWeight = Math.min(
        MAX_OBSERVATION_WEIGHT,
        existing.weight + OBSERVATION_WEIGHT_BOOST,
      );
      return this.prisma.aiObservation.update({
        where: { id: existing.id },
        data: {
          summary: action === 'update' ? summary : existing.summary,
          weight: restoredWeight,
          lastTriggeredAt: new Date(),
        },
      });
    }

    return this.prisma.aiObservation.create({
      data: { userId, tag, summary, weight: INITIAL_OBSERVATION_WEIGHT },
    });
  }

  async saveComment(expenseId: string, content: string) {
    return this.prisma.aiComment.upsert({
      where: { expenseId },
      create: { expenseId, content },
      update: { content },
    });
  }

  async getCommentByExpenseId(expenseId: string) {
    return this.prisma.aiComment.findUnique({ where: { expenseId } });
  }

  async decayAllWeights() {
    const oneDayAgo = new Date(Date.now() - ONE_DAY_MS);
    const observations = await this.prisma.aiObservation.findMany({
      where: { lastTriggeredAt: { lt: oneDayAgo } },
      select: { id: true, weight: true, lastTriggeredAt: true },
    });

    const updates = observations.map((obs) => {
      const daysSince = (Date.now() - obs.lastTriggeredAt.getTime()) / ONE_DAY_MS;
      const newWeight = obs.weight * Math.exp(-WEIGHT_DECAY_K * daysSince);
      return this.prisma.aiObservation.update({
        where: { id: obs.id },
        data: { weight: Math.max(newWeight, 0) },
      });
    });

    await Promise.all(updates);

    return { processed: observations.length };
  }

  async getActiveObservations(userId: string) {
    return this.prisma.aiObservation.findMany({
      where: { userId, weight: { gt: DORMANT_WEIGHT_THRESHOLD } },
      orderBy: { weight: 'desc' },
      take: ACTIVE_OBSERVATIONS_LIMIT,
    });
  }

  async getAllObservations(userId: string) {
    return this.prisma.aiObservation.findMany({
      where: { userId },
      orderBy: { weight: 'desc' },
    });
  }

  async findExpenseForComment(expenseId: string, userId: string) {
    return this.prisma.expense.findFirst({
      where: { id: expenseId, userId },
      select: {
        id: true,
        amount: true,
        description: true,
        date: true,
        category: { select: { id: true, title: true } },
      },
    });
  }

  async findUserForComment(userId: string) {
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

  async findExpenseOwnership(expenseId: string, userId: string) {
    return this.prisma.expense.findFirst({
      where: { id: expenseId, userId },
      select: { id: true },
    });
  }
}
