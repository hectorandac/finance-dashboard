import { LoginRequestSchema } from "@finance/domain";
import type { FastifyInstance } from "fastify";
import { AUTH_COOKIE_NAME } from "../plugins/authPlugin.js";

const isProduction = process.env.NODE_ENV === "production";

export async function authRoutes(app: FastifyInstance): Promise<void> {
  app.post("/auth/login", async (request, reply) => {
    const parsed = LoginRequestSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.code(400).send({ error: "Invalid request", details: parsed.error.flatten() });
    }

    const user = await app.authService.verifyCredentials(parsed.data.username, parsed.data.password);
    if (!user) {
      return reply.code(401).send({ error: "Invalid username or password" });
    }

    const token = app.jwt.sign({ id: user.id, username: user.username });

    reply.setCookie(AUTH_COOKIE_NAME, token, {
      httpOnly: true,
      secure: isProduction,
      sameSite: "lax",
      path: "/",
    });

    return { token, user };
  });

  app.post("/auth/logout", async (_request, reply) => {
    reply.clearCookie(AUTH_COOKIE_NAME, { path: "/" });
    return { success: true };
  });

  app.get("/auth/me", { preHandler: app.authenticate }, async (request) => {
    return { user: request.user };
  });
}
