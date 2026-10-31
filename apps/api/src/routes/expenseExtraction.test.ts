import { MongoMemoryServer } from "mongodb-memory-server";
import { MongoClient, type Db } from "mongodb";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import type { FastifyInstance } from "fastify";
import { buildApp } from "../app.js";

interface MultipartPart {
  name: string;
  value: string;
  filename?: string;
  contentType?: string;
}

function buildMultipartBody(parts: MultipartPart[]): { boundary: string; body: Buffer } {
  const boundary = `----testboundary${Math.random().toString(16).slice(2)}`;
  const chunks: Buffer[] = [];
  for (const part of parts) {
    chunks.push(Buffer.from(`--${boundary}\r\n`));
    if (part.filename !== undefined) {
      chunks.push(
        Buffer.from(`Content-Disposition: form-data; name="${part.name}"; filename="${part.filename}"\r\n`),
      );
      chunks.push(Buffer.from(`Content-Type: ${part.contentType ?? "application/octet-stream"}\r\n\r\n`));
    } else {
      chunks.push(Buffer.from(`Content-Disposition: form-data; name="${part.name}"\r\n\r\n`));
    }
    chunks.push(Buffer.from(part.value));
    chunks.push(Buffer.from("\r\n"));
  }
  chunks.push(Buffer.from(`--${boundary}--\r\n`));
  return { boundary, body: Buffer.concat(chunks) };
}

describe("expense extraction route", () => {
  let mongo: MongoMemoryServer;
  let client: MongoClient;
  let db: Db;
  let app: FastifyInstance;
  let token: string;
  let ollamaResponseText = "";
  let ollamaOk = true;

  function auth() {
    return { authorization: `Bearer ${token}` };
  }

  beforeAll(async () => {
    mongo = await MongoMemoryServer.create();
    client = new MongoClient(mongo.getUri());
    await client.connect();
    db = client.db("finance-test");

    const fetchMock = vi.fn(async () => ({
      ok: ollamaOk,
      status: ollamaOk ? 200 : 500,
      json: async () => ({ response: ollamaResponseText }),
    })) as unknown as typeof fetch;

    app = await buildApp({
      db,
      webOrigin: "http://localhost:3000",
      jwtSecret: "test-secret-test-secret-test-secret",
      fxApiBaseUrl: "http://localhost:0/unused",
      fxCacheTtlHours: 24,
      ollamaBaseUrl: "http://localhost:0/unused",
      ollamaModel: "test-model",
      marketDataPollIntervalMinutes: 5,
      ollamaFetchImpl: fetchMock,
    });
    token = app.jwt.sign({ id: "user-1", username: "hector" });

    // Trigger default-category seeding (GET /categories seeds on first call).
    await app.inject({ method: "GET", url: "/categories", headers: auth() });
  });

  afterAll(async () => {
    await app.close();
    await client.close();
    await mongo.stop();
  });

  it("rejects unauthenticated requests", async () => {
    const res = await app.inject({ method: "POST", url: "/expenses/extract" });
    expect(res.statusCode).toBe(401);
  });

  it("returns 400 when no file is provided", async () => {
    const { boundary, body } = buildMultipartBody([{ name: "note", value: "no file part here" }]);
    const res = await app.inject({
      method: "POST",
      url: "/expenses/extract",
      headers: { ...auth(), "content-type": `multipart/form-data; boundary=${boundary}` },
      payload: body,
    });
    expect(res.statusCode).toBe(400);
  });

  it("returns 415 for a non-image file", async () => {
    const { boundary, body } = buildMultipartBody([
      { name: "image", value: "hello", filename: "note.txt", contentType: "text/plain" },
    ]);
    const res = await app.inject({
      method: "POST",
      url: "/expenses/extract",
      headers: { ...auth(), "content-type": `multipart/form-data; boundary=${boundary}` },
      payload: body,
    });
    expect(res.statusCode).toBe(415);
  });

  it("extracts transactions and matches a real category", async () => {
    ollamaOk = true;
    ollamaResponseText = JSON.stringify({
      transactions: [{ category: "Groceries", amount: 42.5, currency: "USD", description: "Walmart" }],
    });
    const { boundary, body } = buildMultipartBody([
      { name: "image", value: "fake-image-bytes", filename: "shot.png", contentType: "image/png" },
    ]);
    const res = await app.inject({
      method: "POST",
      url: "/expenses/extract",
      headers: { ...auth(), "content-type": `multipart/form-data; boundary=${boundary}` },
      payload: body,
    });
    expect(res.statusCode).toBe(200);
    const result = res.json() as {
      transactions: {
        category: { name: string } | null;
        suggestedCategoryName: string;
        amount: number;
        currency: string;
        description: string;
      }[];
    };
    expect(result.transactions).toHaveLength(1);
    expect(result.transactions[0]!.category?.name).toBe("Groceries");
    expect(result.transactions[0]!.suggestedCategoryName).toBe("Groceries");
    expect(result.transactions[0]!.amount).toBe(42.5);
    expect(result.transactions[0]!.currency).toBe("USD");
    expect(result.transactions[0]!.description).toBe("Walmart");
  });

  it("returns category: null when the model's category doesn't match a real one", async () => {
    ollamaOk = true;
    ollamaResponseText = JSON.stringify({
      transactions: [{ category: "NotARealCategory", amount: 10, currency: "USD", description: "Mystery" }],
    });
    const { boundary, body } = buildMultipartBody([
      { name: "image", value: "fake-image-bytes", filename: "shot.png", contentType: "image/png" },
    ]);
    const res = await app.inject({
      method: "POST",
      url: "/expenses/extract",
      headers: { ...auth(), "content-type": `multipart/form-data; boundary=${boundary}` },
      payload: body,
    });
    expect(res.statusCode).toBe(200);
    const result = res.json() as {
      transactions: { category: unknown; suggestedCategoryName: string }[];
    };
    expect(result.transactions[0]!.category).toBeNull();
    expect(result.transactions[0]!.suggestedCategoryName).toBe("NotARealCategory");
  });

  it("returns 502 when the model response is not valid JSON", async () => {
    ollamaOk = true;
    ollamaResponseText = "not valid json {{{";
    const { boundary, body } = buildMultipartBody([
      { name: "image", value: "fake-image-bytes", filename: "shot.png", contentType: "image/png" },
    ]);
    const res = await app.inject({
      method: "POST",
      url: "/expenses/extract",
      headers: { ...auth(), "content-type": `multipart/form-data; boundary=${boundary}` },
      payload: body,
    });
    expect(res.statusCode).toBe(502);
  });
});
