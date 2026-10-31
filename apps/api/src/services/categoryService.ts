import {
  DEFAULT_CATEGORY_NAMES,
  moneyFromInput,
  type Category,
  type CreateCategoryRequest,
  type UpdateCategoryRequest,
} from "@finance/domain";
import type {
  CategoryRepository,
  UpdateCategoryInput,
} from "../repositories/categoryRepository.js";

export class CategoryService {
  constructor(private readonly categories: CategoryRepository) {}

  /** Seeds the default categories the first time an owner has none. */
  async listForOwner(ownerId: string, includeInactive = false): Promise<Category[]> {
    const count = await this.categories.countForOwner(ownerId);
    if (count === 0) {
      await this.categories.seedDefaults(ownerId, DEFAULT_CATEGORY_NAMES);
    }
    return this.categories.listForOwner(ownerId, includeInactive);
  }

  async create(ownerId: string, input: CreateCategoryRequest): Promise<Category> {
    return this.categories.create({
      ownerId,
      name: input.name,
      ...(input.color !== undefined && { color: input.color }),
      ...(input.monthlyBudgetTarget !== undefined && {
        monthlyBudgetTarget: moneyFromInput(input.monthlyBudgetTarget),
      }),
    });
  }

  async update(ownerId: string, id: string, patch: UpdateCategoryRequest): Promise<Category | null> {
    const repoPatch: UpdateCategoryInput = {};
    if (patch.name !== undefined) repoPatch.name = patch.name;
    if (patch.active !== undefined) repoPatch.active = patch.active;
    if (patch.color !== undefined) repoPatch.color = patch.color;
    if (patch.monthlyBudgetTarget !== undefined) {
      repoPatch.monthlyBudgetTarget =
        patch.monthlyBudgetTarget === null ? null : moneyFromInput(patch.monthlyBudgetTarget);
    }
    return this.categories.update(ownerId, id, repoPatch);
  }

  async deactivate(ownerId: string, id: string): Promise<Category | null> {
    return this.categories.update(ownerId, id, { active: false });
  }
}
