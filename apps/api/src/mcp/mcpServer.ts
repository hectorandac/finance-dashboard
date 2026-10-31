import { createHash, timingSafeEqual } from "node:crypto";

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import type { Transport } from "@modelcontextprotocol/sdk/shared/transport.js";
import Fastify, { type FastifyInstance } from "fastify";

import { registerTools, type OwnerRequest } from "./tools.js";

export interface McpOptions {
  /** Shared secret the client sends as `Authorization: Bearer <token>`. */
  token: string;
  /** The user whose data the tools act on (single-owner app). */
  ownerUsername: string;
}

function digest(value: string): Buffer {
  return createHash("sha256").update(value).digest();
}

/** YYYY-MM in the process's local time zone (set TZ in the deployment). */
export function currentMonth(now = new Date()): string {
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}

/**
 * A separate listener for MCP (Streamable HTTP, stateless JSON responses), so it
 * is never behind the public ingress: only the REST port is exposed there.
 * Tools reach the data through `app` (the REST app) in-process.
 */
export async function buildMcpApp(app: FastifyInstance, opts: McpOptions): Promise<FastifyInstance> {
  const mcp = Fastify({ logger: true });
  const expected = digest(`Bearer ${opts.token}`);

  const call: OwnerRequest = async (method, url, body) => {
    const owner = await app.userRepository.findByUsername(opts.ownerUsername);
    if (!owner) throw new Error(`MCP owner "${opts.ownerUsername}" does not exist`);
    const token = app.jwt.sign({ id: owner.id, username: owner.username }, { expiresIn: "5m" });
    const res = await app.inject({
      method,
      url,
      headers: { authorization: `Bearer ${token}` },
      ...(body !== undefined && { payload: body as object }),
    });
    let parsed: unknown = res.body;
    try {
      parsed = res.json();
    } catch {
      // non-JSON body: keep the text
    }
    return { status: res.statusCode, body: parsed };
  };

  mcp.get("/health", async () => ({ status: "ok" }));

  mcp.post("/mcp", async (request, reply) => {
    if (!timingSafeEqual(digest(request.headers.authorization ?? ""), expected)) {
      return reply.code(401).send({ jsonrpc: "2.0", error: { code: -32001, message: "Unauthorized" }, id: null });
    }
    // Stateless (no sessionIdGenerator): a fresh server + transport per request,
    // nothing kept between calls.
    const server = new McpServer({ name: "finance", version: "1.0.0" });
    registerTools(server, { call, log: request.log, currentMonth: () => currentMonth() });
    const transport = new StreamableHTTPServerTransport({ enableJsonResponse: true });
    reply.raw.on("close", () => {
      void transport.close();
      void server.close();
    });
    // The SDK's optional callbacks don't satisfy exactOptionalPropertyTypes.
    await server.connect(transport as unknown as Transport);
    reply.hijack();
    await transport.handleRequest(request.raw, reply.raw, request.body);
  });

  const notAllowed = async (_request: unknown, reply: { code: (n: number) => { send: (b: unknown) => unknown } }) =>
    reply.code(405).send({ jsonrpc: "2.0", error: { code: -32000, message: "Method not allowed" }, id: null });
  mcp.get("/mcp", notAllowed);
  mcp.delete("/mcp", notAllowed);

  return mcp;
}
