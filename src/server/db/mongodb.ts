import mongoose from "mongoose";
import { env, requireEnv } from "@/server/config/env";

type MongooseCache = { connection: typeof mongoose | null; promise: Promise<typeof mongoose> | null };
const globalWithMongoose = globalThis as typeof globalThis & { __mongoose?: MongooseCache };
const cache = globalWithMongoose.__mongoose ?? { connection: null, promise: null };
globalWithMongoose.__mongoose = cache;

export async function connectMongo() {
  if (cache.connection) return cache.connection;
  if (!cache.promise) {
    cache.promise = mongoose.connect(requireEnv("MONGODB_URI"), {
      dbName: env("MONGODB_DB_NAME") || "musema_electronics",
      bufferCommands: false,
      maxPoolSize: 10,
      minPoolSize: 1,
      serverSelectionTimeoutMS: 8_000,
    });
  }
  try {
    cache.connection = await cache.promise;
  } catch (error) {
    cache.promise = null;
    throw error;
  }
  return cache.connection;
}

export async function mongoHealth() {
  const connection = await connectMongo();
  await connection.connection.db?.admin().ping();
  return connection.connection.readyState === 1;
}
