/// Mirrors packages/domain's currency registry (USD, KRW, DOP) — kept as a
/// small hand-copied list here since the Dart client has no direct access
/// to the TS domain package.
const supportedCurrencies = ['USD', 'KRW', 'DOP'];

/// Minor-unit digits per currency (0 for KRW, 2 otherwise) — mirrors
/// packages/domain/src/money/currency.ts. Drives the money keypad's decimal
/// handling (KRW never shows/accepts a decimal point).
const _currencyDecimalDigits = {'USD': 2, 'KRW': 0, 'DOP': 2};

int decimalDigitsFor(String currency) => _currencyDecimalDigits[currency] ?? 2;
