import type { Quote } from "@finance/domain";
import type { Collection, Db } from "mongodb";

interface QuoteDocument {
  _id: string; // `${market}:${symbol}`
  symbol: string;
  market: string;
  price: number;
  currency: string;
  changePercent?: number;
  fetchedAt: Date;
}

function key(symbol: string, market: string): string {
  return `${market}:${symbol}`;
}

function toQuote(doc: QuoteDocument): Quote {
  return {
    symbol: doc.symbol,
    market: doc.market,
    price: doc.price,
    currency: doc.currency,
    ...(doc.changePercent !== undefined && { changePercent: doc.changePercent }),
    asOf: doc.fetchedAt,
  };
}

/**
 * The latest known price per symbol, shared across all owners (a quote
 * isn't owner-scoped data). No expiry index — a stale cached quote is still
 * better to show than none at all; staleness is a display concern for the
 * caller (compare `asOf` against the poll interval), not something this
 * repository deletes out from under a request.
 */
export class QuoteCacheRepository {
  private readonly collection: Collection<QuoteDocument>;

  constructor(db: Db) {
    this.collection = db.collection<QuoteDocument>("marketQuotes");
  }

  async ensureIndexes(): Promise<void> {
    await this.collection.createIndex({ symbol: 1, market: 1 });
  }

  async getMany(symbols: { symbol: string; market: string }[]): Promise<Quote[]> {
    if (symbols.length === 0) return [];
    const ids = symbols.map((s) => key(s.symbol, s.market));
    const docs = await this.collection.find({ _id: { $in: ids } }).toArray();
    return docs.map(toQuote);
  }

  async upsertMany(quotes: Quote[]): Promise<void> {
    if (quotes.length === 0) return;
    const ops = quotes.map((q) => ({
      updateOne: {
        filter: { _id: key(q.symbol, q.market) },
        update: {
          $set: {
            symbol: q.symbol,
            market: q.market,
            price: q.price,
            currency: q.currency,
            ...(q.changePercent !== undefined && { changePercent: q.changePercent }),
            fetchedAt: q.asOf,
          },
        },
        upsert: true,
      },
    }));
    await this.collection.bulkWrite(ops);
  }
}
