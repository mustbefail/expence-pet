import type { CreateCategoryInput, UpdateCategoryInput } from '@expense-pet/shared';
import type { CategoriesRepository } from '@/modules/categories/categories.repository';
import { BadRequestError, NotFoundError } from '@/shared/errors';

export class CategoriesService {
  constructor(private repository: CategoriesRepository) {}

  async create(userId: string, data: CreateCategoryInput) {
    return this.repository.create(userId, data);
  }

  async update(userId: string, id: number, data: UpdateCategoryInput) {
    const category = await this.repository.findOwnedCategory(userId, id);
    if (!category) throw new NotFoundError("Category not found or you don't have access to it");
    if (category.isBase) throw new BadRequestError("You can't update base category");
    return this.repository.update(id, data);
  }

  async delete(userId: string, id: number) {
    const category = await this.repository.findOwnedCategory(userId, id);
    if (!category) throw new NotFoundError("Category not found or you don't have access to it");
    if (category.isBase) throw new BadRequestError("You can't delete base category");

    const baseCategory = await this.repository.findBaseCategory();
    if (!baseCategory)
      throw new NotFoundError('Base category not found. Please contact support to fix this issue.');

    return this.repository.deleteAndReassign(userId, id, baseCategory.id);
  }

  async all(userId: string) {
    return this.repository.getUserCategories(userId);
  }
}
