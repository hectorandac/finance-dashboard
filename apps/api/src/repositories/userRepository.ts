import type { Collection, Db } from "mongodb";
import type { User } from "@finance/domain";

interface UserDocument {
  _id: string;
  username: string;
  passwordHash: string;
  createdAt: Date;
}

function toUser(doc: UserDocument): User {
  return {
    id: doc._id,
    username: doc.username,
    passwordHash: doc.passwordHash,
    createdAt: doc.createdAt,
  };
}

export class UserRepository {
  private readonly collection: Collection<UserDocument>;

  constructor(db: Db) {
    this.collection = db.collection<UserDocument>("users");
  }

  async ensureIndexes(): Promise<void> {
    await this.collection.createIndex({ username: 1 }, { unique: true });
  }

  async findByUsername(username: string): Promise<User | null> {
    const doc = await this.collection.findOne({ username });
    return doc ? toUser(doc) : null;
  }

  async findById(id: string): Promise<User | null> {
    const doc = await this.collection.findOne({ _id: id });
    return doc ? toUser(doc) : null;
  }

  async upsertByUsername(user: { id: string; username: string; passwordHash: string }): Promise<void> {
    await this.collection.updateOne(
      { username: user.username },
      {
        $set: { username: user.username, passwordHash: user.passwordHash },
        $setOnInsert: { _id: user.id, createdAt: new Date() },
      },
      { upsert: true },
    );
  }
}
