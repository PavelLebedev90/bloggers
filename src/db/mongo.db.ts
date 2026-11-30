import os from "node:os";
import { config } from "../core/config/setup.config";
import mongoose, { Mongoose } from "mongoose";
import { ensureIndexes } from "./collections";

export let client: Mongoose;

export async function runDB(url: string): Promise<void> {
  try {
    client = await mongoose.connect(url, {
      dbName: config.mongodbName,
      runtimeAdapters: { os },
    });
    await ensureIndexes();

    console.log("✅ Connected to the database");
  } catch (e: unknown) {
    if (client) {
      await client.disconnect();
    }

    throw new Error(`❌ Database not connected: ${JSON.stringify(e)}`);
  }
}
