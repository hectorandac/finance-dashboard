import { getCurrency } from "./currency.js";

/**
 * Value object for a monetary amount in one currency, stored as integer minor
 * units (cents, won, etc.) to avoid floating-point drift. Arithmetic is only
 * allowed between amounts of the same currency — converting across currencies
 * is a deliberate, explicit operation (see ConversionService), never implicit,
 * so amounts are never silently force-converted to USD.
 */
export class Money {
  private constructor(
    public readonly minorUnits: number,
    public readonly currency: string,
  ) {}

  static fromMinorUnits(minorUnits: number, currency: string): Money {
    if (!Number.isInteger(minorUnits)) {
      throw new Error(`Money minor units must be an integer, got ${minorUnits}`);
    }
    getCurrency(currency); // throws if unsupported
    return new Money(minorUnits, currency);
  }

  static fromMajorUnits(amount: number, currency: string): Money {
    const { minorUnitDigits } = getCurrency(currency);
    const minorUnits = Math.round(amount * 10 ** minorUnitDigits);
    return new Money(minorUnits, currency);
  }

  static zero(currency: string): Money {
    return Money.fromMinorUnits(0, currency);
  }

  toMajorUnits(): number {
    const { minorUnitDigits } = getCurrency(this.currency);
    return this.minorUnits / 10 ** minorUnitDigits;
  }

  private assertSameCurrency(other: Money): void {
    if (other.currency !== this.currency) {
      throw new Error(
        `Cannot operate on Money of different currencies (${this.currency} vs ${other.currency}). ` +
          `Convert explicitly via ConversionService first.`,
      );
    }
  }

  add(other: Money): Money {
    this.assertSameCurrency(other);
    return Money.fromMinorUnits(this.minorUnits + other.minorUnits, this.currency);
  }

  subtract(other: Money): Money {
    this.assertSameCurrency(other);
    return Money.fromMinorUnits(this.minorUnits - other.minorUnits, this.currency);
  }

  isZero(): boolean {
    return this.minorUnits === 0;
  }

  isNegative(): boolean {
    return this.minorUnits < 0;
  }

  equals(other: Money): boolean {
    return this.currency === other.currency && this.minorUnits === other.minorUnits;
  }

  compare(other: Money): -1 | 0 | 1 {
    this.assertSameCurrency(other);
    if (this.minorUnits === other.minorUnits) return 0;
    return this.minorUnits < other.minorUnits ? -1 : 1;
  }

  toJSON(): { minorUnits: number; currency: string } {
    return { minorUnits: this.minorUnits, currency: this.currency };
  }
}
