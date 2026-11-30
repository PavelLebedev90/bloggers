import { MongoMemoryServer } from "mongodb-memory-server";
import os from "node:os";
import mongoose, { Mongoose } from "mongoose";
import { ensureIndexes } from "../../../src/db/collections";

export function setupDbLifecycle() {
  let mongod: MongoMemoryServer;

  let client: Mongoose;

  beforeAll(async () => {
    mongod = await MongoMemoryServer.create();

    client = await mongoose.connect(mongod.getUri(), {
      dbName: "test",
      runtimeAdapters: { os },
    });
    await ensureIndexes();
  }, 120_000);

  afterEach(async () => {
    const collections = (await mongoose.connection.db?.collections()) ?? [];
    await Promise.all(collections.map((c) => c.deleteMany({})));
  });

  afterAll(async () => {
    if (client) {
      await client.disconnect();
    }
    if (mongod) {
      await mongod.stop();
    }
  });
}
