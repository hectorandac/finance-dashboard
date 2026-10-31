import { randomUUID } from "node:crypto";

import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";
import type { Transport } from "@modelcontextprotocol/sdk/shared/transport.js";
import type { FastifyInstance } from "fastify";
import { MongoMemoryServer } from "mongodb-memory-server";
import { MongoClient } from "mongodb";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { buildApp } from "../app.js";
import { buildMcpApp, currentMonth } from "./mcpServer.js";

const TOKEN = "test-mcp-token-test-mcp-token-0123456789";

type ToolResult = { isError?: boolean; content: { type: string; text: string }[] };

describe("MCP server", () => {
  let mongo: MongoMemoryServer;
  let client: MongoClient;
  let app: FastifyInstance;
  let mcp: FastifyInstance;
  let mcpClient: Client;

  async function tool(name: string, args: Record<string, unknown> = {}): Promise<{ isError: boolean; data: unknown }> {
    const res = (await mcpClient.callTool({ name, arguments: args })) as ToolResult;
    const text = res.content[0]?.text ?? "";
    let data: unknown = text;
    try {
      data = JSON.parse(text);
    } catch {
      // error messages are plain text
    }
    return { isError: Boolean(res.isError), data };
  }

  beforeAll(async () => {
    mongo = await MongoMemoryServer.create();
    client = new MongoClient(mongo.getUri());
    await client.connect();
    const db = client.db("finance-test");
    app = await buildApp({
      db,
      webOrigin: "http://localhost:3000",
      jwtSecret: "test-secret-test-secret-test-secret",
      fxApiBaseUrl: "http://localhost:0/unused",
      fxCacheTtlHours: 24,
      ollamaBaseUrl: "http://localhost:0/unused",
      ollamaModel: "test-model",
      marketDataPollIntervalMinutes: 5,
    });
    await app.userRepository.upsertByUsername({ id: randomUUID(), username: "owner", passwordHash: "unused" });

    mcp = await buildMcpApp(app, { token: TOKEN, ownerUsername: "owner" });
    await mcp.listen({ port: 0, host: "127.0.0.1" });
    const address = mcp.server.address();
    const port = typeof address === "object" && address ? address.port : 0;
    mcpClient = new Client({ name: "test", version: "1.0.0" });
    const transport = new StreamableHTTPClientTransport(new URL(`http://127.0.0.1:${port}/mcp`), {
      requestInit: { headers: { authorization: `Bearer ${TOKEN}` } },
    });
    // The SDK's optional callbacks don't satisfy exactOptionalPropertyTypes.
    await mcpClient.connect(transport as unknown as Transport);
  });

  afterAll(async () => {
    await mcpClient.close();
    await mcp.close();
    await app.close();
    await client.close();
    await mongo.stop();
  });

  it("rejects requests without the token", async () => {
    const res = await mcp.inject({
      method: "POST",
      url: "/mcp",
      headers: { accept: "application/json, text/event-stream" },
      payload: { jsonrpc: "2.0", id: 1, method: "tools/list" },
    });
    expect(res.statusCode).toBe(401);
  });

  it("exposes task-level tools and no delete tool", async () => {
    const { tools } = await mcpClient.listTools();
    const names = tools.map((t) => t.name);
    expect(names).toContain("overview");
    expect(names).toContain("quick_add_expense");
    expect(names.some((n) => n.includes("delete"))).toBe(false);
  });

  it("needs the owner's confirmation to change the budget structure", async () => {
    const refused = await tool("change_setup", { entity: "category", action: "create", data: { name: "Food" } });
    expect(refused.isError).toBe(true);

    const created = await tool("change_setup", {
      entity: "category",
      action: "create",
      data: { name: "Food" },
      confirmedByOwner: true,
    });
    expect(created.isError).toBe(false);
  });

  it("logs an expense into the current month and shows it in the overview", async () => {
    const setup = (await tool("list_setup")).data as { categories: { categories: { id: string; name: string }[] } };
    const food = setup.categories.categories.find((c) => c.name === "Food");
    expect(food).toBeDefined();

    const added = await tool("quick_add_expense", {
      categoryId: food!.id,
      amount: { amount: 12500, currency: "KRW" },
    });
    expect(added.isError).toBe(false);

    const overview = (await tool("overview")).data as { month: string; close: { monthlyClose: { month: string } } };
    expect(overview.month).toBe(currentMonth());
    expect(overview.close.monthlyClose.month).toBe(currentMonth());
  });

  it("refuses to edit an earlier month without confirmation", async () => {
    const res = await tool("edit_month", { month: "2000-01", totalIncome: { amount: 1, currency: "KRW" } });
    expect(res.isError).toBe(true);
    expect(String(res.data)).toContain("ask the owner");
  });
});
