import {
  MAX_TOTAL_CONTRIBUTION_PERCENT,
  type CategoryFundLink,
  type CreateCategoryFundLinkRequest,
  type UpdateCategoryFundLinkRequest,
} from "@finance/domain";
import type { CategoryRepository } from "../repositories/categoryRepository.js";
import type { CategoryFundLinkRepository } from "../repositories/categoryFundLinkRepository.js";
import type { FundRepository } from "../repositories/fundRepository.js";

export class LinkTargetNotFoundError extends Error {}
export class ContributionPercentExceededError extends Error {}

export class CategoryFundLinkService {
  constructor(
    private readonly links: CategoryFundLinkRepository,
    private readonly categories: CategoryRepository,
    private readonly funds: FundRepository,
  ) {}

  listForOwner(ownerId: string): Promise<CategoryFundLink[]> {
    return this.links.listForOwner(ownerId);
  }

  /**
   * Dragging a connector onto a category links it to that fund — a category
   * can have several such links (many-to-many), but their contributionPercent
   * values together may never exceed 100% of that category's expense share.
   */
  async setLink(ownerId: string, input: CreateCategoryFundLinkRequest): Promise<CategoryFundLink> {
    const [category, fund] = await Promise.all([
      this.categories.findById(ownerId, input.categoryId),
      this.funds.findById(ownerId, input.fundId),
    ]);
    if (!category || !fund) {
      throw new LinkTargetNotFoundError("Category or fund not found for this owner");
    }
    const siblings = await this.links.findAllByCategoryId(ownerId, input.categoryId);
    this.assertWithinBudget(
      siblings.filter((link) => link.fundId !== input.fundId),
      input.contributionPercent,
    );
    return this.links.setLink(ownerId, input);
  }

  async update(
    ownerId: string,
    id: string,
    patch: UpdateCategoryFundLinkRequest,
  ): Promise<CategoryFundLink | null> {
    if (patch.fundId !== undefined) {
      const fund = await this.funds.findById(ownerId, patch.fundId);
      if (!fund) throw new LinkTargetNotFoundError("Fund not found for this owner");
    }
    if (patch.contributionPercent !== undefined) {
      const current = await this.links.findById(ownerId, id);
      if (!current) return null;
      const siblings = await this.links.findAllByCategoryId(ownerId, current.categoryId);
      this.assertWithinBudget(
        siblings.filter((link) => link.id !== id),
        patch.contributionPercent,
      );
    }
    return this.links.update(ownerId, id, patch);
  }

  async delete(ownerId: string, id: string): Promise<boolean> {
    return this.links.delete(ownerId, id);
  }

  /**
   * `otherLinks` must already exclude whichever link `newPercent` is being
   * applied to (an existing link being updated, or an existing link to the
   * same fund that setLink would just update in place).
   */
  private assertWithinBudget(otherLinks: CategoryFundLink[], newPercent: number): void {
    const otherLinksTotal = otherLinks.reduce((sum, link) => sum + link.contributionPercent, 0);
    if (otherLinksTotal + newPercent > MAX_TOTAL_CONTRIBUTION_PERCENT) {
      throw new ContributionPercentExceededError(
        `This category is already allocated ${otherLinksTotal}% — ${newPercent}% more would exceed ${MAX_TOTAL_CONTRIBUTION_PERCENT}%`,
      );
    }
  }
}
