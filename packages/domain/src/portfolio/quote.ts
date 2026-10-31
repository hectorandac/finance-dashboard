/**
 * A live price snapshot for one symbol, fetched from a market-data provider
 * (or served from cache). Kept as a plain interface rather than wrapping
 * `price` in Money — a provider's currency isn't guaranteed to be in the
 * app's supported-currency registry (e.g. JPY isn't registered yet even
 * though Japan is a market this feature targets), so the raw value is
 * parsed here first and only turned into Money once portfolioMath confirms
 * the currency is one the rest of the app can do arithmetic on.
 */
export interface Quote {
  symbol: string;
  market: string;
  price: number;
  currency: string;
  changePercent?: number;
  asOf: Date;
}
