import type { UserUpdateInput } from '@expense-pet/shared';
import argon2 from 'argon2';
import type { PrismaClient } from '@/prisma/client';
import { ConflictError, NotFoundError } from '@/shared/errors';
import { handlePrismaError } from '@/shared/prisma-error';

const userSafeSelect = {
  id: true,
  name: true,
  email: true,
  currency: true,
  dob: true,
  gender: true,
};

export class UserService {
  constructor(private prisma: PrismaClient) {}

  async create(email: string, password: string) {
    const existing = await this.prisma.user.findUnique({ where: { email } });
    if (existing) throw new ConflictError('User already exists');

    const passwordHash = await argon2.hash(password);
    const user = await this.prisma.user.create({ data: { email, passwordHash } });
    return user.id;
  }

  async update(userId: string, data: UserUpdateInput) {
    return this.prisma.user
      .update({ where: { id: userId }, data, select: userSafeSelect })
      .catch(handlePrismaError);
  }

  async delete(userId: string) {
    // Ordered delete to avoid the Category.userId(Cascade) <-> Expense.categoryId(Restrict)
    // collision: clear the user's expenses, then their owned categories, then the user.
    return this.prisma
      .$transaction(async (tx) => {
        await tx.expense.deleteMany({ where: { userId } });
        await tx.category.deleteMany({ where: { userId } });
        return tx.user.delete({ where: { id: userId } });
      })
      .catch(handlePrismaError);
  }

  async getById(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: userSafeSelect,
    });
    if (!user) throw new NotFoundError('User not found');
    return user;
  }
}
