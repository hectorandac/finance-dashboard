import argon2 from "argon2";
import type { AuthenticatedUser } from "@finance/domain";
import type { UserRepository } from "../repositories/userRepository.js";

export class AuthService {
  constructor(private readonly users: UserRepository) {}

  async verifyCredentials(username: string, password: string): Promise<AuthenticatedUser | null> {
    const user = await this.users.findByUsername(username);
    if (!user) return null;

    const valid = await argon2.verify(user.passwordHash, password);
    if (!valid) return null;

    return { id: user.id, username: user.username };
  }

  static async hashPassword(password: string): Promise<string> {
    return argon2.hash(password);
  }
}
