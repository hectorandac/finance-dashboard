import { describe, expect, it } from "vitest";
import { Category } from "../category/category.js";
import { matchCategoryByName } from "./expenseExtraction.js";

function category(name: string): Category {
  return {
    id: name.toLowerCase(),
    ownerId: "owner-1",
    name,
    active: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  };
}

const CATEGORIES = [category("Groceries"), category("Dining Out"), category("Transportation")];

describe("matchCategoryByName", () => {
  it("matches on an exact name", () => {
    expect(matchCategoryByName(CATEGORIES, "Groceries")?.name).toBe("Groceries");
  });

  it("matches case-insensitively", () => {
    expect(matchCategoryByName(CATEGORIES, "groceries")?.name).toBe("Groceries");
    expect(matchCategoryByName(CATEGORIES, "GROCERIES")?.name).toBe("Groceries");
  });

  it("tolerates surrounding whitespace", () => {
    expect(matchCategoryByName(CATEGORIES, "  Dining Out  ")?.name).toBe("Dining Out");
  });

  it("returns undefined rather than guessing when nothing matches", () => {
    expect(matchCategoryByName(CATEGORIES, "Entertainment")).toBeUndefined();
  });

  it("returns undefined against an empty category list", () => {
    expect(matchCategoryByName([], "Groceries")).toBeUndefined();
  });
});
