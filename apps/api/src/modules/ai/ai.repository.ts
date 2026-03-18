import type { PrismaClient } from '@/prisma/client';

const DECAY_K = 0.05; // ~2-3 тижні до повного загасання
const DORMANT_THRESHOLD = 0.05;

export class AiRepository {
  constructor(private prisma: PrismaClient) {}

  async findObservationsByTags(userId: string, tags: string[]) {
    if (!tags.length) return [];
    return this.prisma.aiObservation.findMany({
      where: {
        userId,
        tag: { in: tags },
      },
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
      const restoredWeight = Math.min(1.0, existing.weight + 0.3);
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
      data: { userId, tag, summary, weight: 1.0 },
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
    const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const observations = await this.prisma.aiObservation.findMany({
      where: { lastTriggeredAt: { lt: oneDayAgo } },
      select: { id: true, weight: true, lastTriggeredAt: true },
    });

    const updates = observations.map((obs) => {
      const daysSince = (Date.now() - obs.lastTriggeredAt.getTime()) / (1000 * 60 * 60 * 24);
      const newWeight = obs.weight * Math.exp(-DECAY_K * daysSince);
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
      where: { userId, weight: { gt: DORMANT_THRESHOLD } },
      orderBy: { weight: 'desc' },
      take: 10,
    });
  }
}
