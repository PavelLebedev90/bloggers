import { injectable } from "inversify";
import mongoose from "mongoose";
@injectable()
export class TestingRepository {
  async clearDB() {
    const collections = (await mongoose.connection.db?.collections()) ?? [];
    await Promise.all(collections.map((c) => c.deleteMany({})));
  }
}
