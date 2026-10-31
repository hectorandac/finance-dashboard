import { describe, expect, it } from "vitest";
import { Money } from "../money/money.js";
import { convertMoney, MissingExchangeRateError } from "./convertMoney.js";

const RATES = { base: "USD", rates: { USD: 1, KRW: 1300, DOP: 59 } };

describe("convertMoney", () => {
  it("returns the same instance value when currencies match", () => {
    const usd = Money.fromMajorUnits(10, "USD");
    expect(convertMoney(usd, "USD", RATES).equals(usd)).toBe(true);
  });

  it("converts from base to a quoted currency", () => {
    const usd = Money.fromMajorUnits(10, "USD");
    const krw = convertMoney(usd, "KRW", RATES);
    expect(krw.currency).toBe("KRW");
    expect(krw.toMajorUnits()).toBeCloseTo(13000);
  });

  it("converts from a quoted currency back to base", () => {
    const krw = Money.fromMajorUnits(1300, "KRW");
    const usd = convertMoney(krw, "USD", RATES);
    expect(usd.toMajorUnits()).toBeCloseTo(1);
  });

  it("converts between two non-base quoted currencies via the base", () => {
    const krw = Money.fromMajorUnits(1300, "KRW"); // = $1 = 59 DOP
    const dop = convertMoney(krw, "DOP", RATES);
    expect(dop.toMajorUnits()).toBeCloseTo(59);
  });

  it("throws when a rate is missing for the source currency", () => {
    const money = Money.fromMajorUnits(10, "DOP");
    expect(() => convertMoney(money, "USD", { base: "USD", rates: {} })).toThrow(MissingExchangeRateError);
  });

  it("throws when a rate is missing for the target currency", () => {
    const money = Money.fromMajorUnits(10, "USD");
    expect(() => convertMoney(money, "DOP", { base: "USD", rates: {} })).toThrow(MissingExchangeRateError);
  });
});
