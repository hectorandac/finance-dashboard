export interface CurrencyDefinition {
  code: string;
  name: string;
  /** Number of digits after the decimal point (e.g. 2 for USD, 0 for KRW). */
  minorUnitDigits: number;
}

/**
 * Adding a currency later is a single registry entry here — nothing else in the
 * domain layer should hardcode a currency list.
 */
const REGISTRY: Record<string, CurrencyDefinition> = {
  USD: { code: "USD", name: "US Dollar", minorUnitDigits: 2 },
  KRW: { code: "KRW", name: "South Korean Won", minorUnitDigits: 0 },
  DOP: { code: "DOP", name: "Dominican Peso", minorUnitDigits: 2 },
};

export type SupportedCurrency = keyof typeof REGISTRY;

export function getCurrency(code: string): CurrencyDefinition {
  const definition = REGISTRY[code];
  if (!definition) {
    throw new Error(`Unsupported currency: ${code}`);
  }
  return definition;
}

export function isSupportedCurrency(code: string): boolean {
  return code in REGISTRY;
}

export function listCurrencies(): CurrencyDefinition[] {
  return Object.values(REGISTRY);
}
