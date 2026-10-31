import {
  moneyFromInput,
  type AtRiskCapitalEntry,
  type CreateAtRiskCapitalEntryRequest,
  type UpdateAtRiskCapitalEntryRequest,
} from "@finance/domain";
import type { AtRiskCapitalRepository } from "../repositories/atRiskCapitalRepository.js";

export class AtRiskCapitalService {
  constructor(private readonly entries: AtRiskCapitalRepository) {}

  listForOwner(ownerId: string): Promise<AtRiskCapitalEntry[]> {
    return this.entries.listForOwner(ownerId);
  }

  create(ownerId: string, input: CreateAtRiskCapitalEntryRequest): Promise<AtRiskCapitalEntry> {
    return this.entries.create({
      ownerId,
      description: input.description,
      principal: moneyFromInput(input.principal),
      dateLent: new Date(input.dateLent),
      ...(input.counterparty !== undefined && { counterparty: input.counterparty }),
      ...(input.notes !== undefined && { notes: input.notes }),
    });
  }

  update(
    ownerId: string,
    id: string,
    patch: UpdateAtRiskCapitalEntryRequest,
  ): Promise<AtRiskCapitalEntry | null> {
    return this.entries.update(ownerId, id, patch);
  }

  delete(ownerId: string, id: string): Promise<boolean> {
    return this.entries.delete(ownerId, id);
  }
}
