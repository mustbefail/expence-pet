import type { UserUpdateInput } from '@expense-pet/shared';
import type { PrismaClient } from '@/prisma/client';
import { handlePrismaError } from '@/shared/prisma-error';

export const userSafeSelect = {
  id: true,
  name: true,
  email: true,
  currency: true,
  dob: true,
  gender: true,
  points: true,
};

export class UserRepository {
  constructor(private prisma: PrismaClient) {}

  async findByEmailForAuth(email: string) {
    return this.prisma.user.findUnique({
      where: { email },
      select: { id: true, passwordHash: true },
    });
  }

  async existsByEmail(email: string) {
    return this.prisma.user.findUnique({ where: { email }, select: { id: true } });
  }

  async create(email: string, passwordHash: string) {
    return this.prisma.user.create({
      data: { email, passwordHash },
      select: { id: true },
    });
  }

  async update(userId: string, data: UserUpdateInput) {
    return this.prisma.user
      .update({ where: { id: userId }, data, select: userSafeSelect })
      .catch(handlePrismaError);
  }

  async deleteWithOwnedData(userId: string) {
    return this.prisma
      .$transaction(async (tx) => {
        await tx.expense.deleteMany({ where: { userId } });
        await tx.category.deleteMany({ where: { userId } });
        return tx.user.delete({ where: { id: userId } });
      })
      .catch(handlePrismaError);
  }

  async findByIdSafe(userId: string) {
    return this.prisma.user.findUnique({ where: { id: userId }, select: userSafeSelect });
  }
}
