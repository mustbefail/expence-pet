import type { UserUpdateInput } from '@expense-pet/shared';
import argon2 from 'argon2';
import { ConflictError, NotFoundError } from '@/shared/errors';
import type { UserRepository } from './user.repository';

export class UserService {
  constructor(private repository: UserRepository) {}

  async create(email: string, password: string) {
    const existing = await this.repository.existsByEmail(email);
    if (existing) throw new ConflictError('User already exists');

    const passwordHash = await argon2.hash(password);
    const user = await this.repository.create(email, passwordHash);
    return user.id;
  }

  async update(userId: string, data: UserUpdateInput) {
    return this.repository.update(userId, data);
  }

  async delete(userId: string) {
    return this.repository.deleteWithOwnedData(userId);
  }

  async getById(userId: string) {
    const user = await this.repository.findByIdSafe(userId);
    if (!user) throw new NotFoundError('User not found');
    return user;
  }
}
