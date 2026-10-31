import { z } from "zod";

/**
 * Every other entity in the domain carries an `ownerId` referencing a User,
 * even though only one user exists today — this is what keeps multi-user
 * sharing additive later instead of a schema rewrite.
 */
export interface User {
  id: string;
  username: string;
  passwordHash: string;
  createdAt: Date;
}

export const LoginRequestSchema = z.object({
  username: z.string().min(1),
  password: z.string().min(1),
});
export type LoginRequest = z.infer<typeof LoginRequestSchema>;

export const AuthenticatedUserSchema = z.object({
  id: z.string(),
  username: z.string(),
});
export type AuthenticatedUser = z.infer<typeof AuthenticatedUserSchema>;
