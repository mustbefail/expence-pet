import argon2 from 'argon2';
import type { PrismaClient } from '@/prisma/client';
import { ConflictError } from '../../shared/errors';

export class UserService {
  constructor(private prisma: PrismaClient) {}

  async create(email: string, password: string) {
    const existing = await this.prisma.user.findUnique({ where: { email } });
    if (existing) throw new ConflictError('User already exists');

    const passwordHash = await argon2.hash(password);

    return this.prisma.$transaction(async (tx) => {
      const user = await tx.user.create({ data: { email, passwordHash } });
      const defaults = await tx.defaultCategory.findMany();
      await tx.category.createMany({
        data: defaults.map((d) => ({ title: d.title, userId: user.id })),
      });
      return user;
    });
  }

  update() {}

  delete() {}

  getAll() {}

  getById() {}
}
