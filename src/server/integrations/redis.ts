import { Redis } from "@upstash/redis";
import { env, requireEnv } from "@/server/config/env";

let redis: Redis | null = null;
let redisAvailable = true;

export function getRedis() {
  if (!redis) redis = new Redis({ url: requireEnv("UPSTASH_REDIS_REST_URL"), token: requireEnv("UPSTASH_REDIS_REST_TOKEN") });
  return redis;
}

export function hasRedis() {
  return redisAvailable && Boolean(env("UPSTASH_REDIS_REST_URL") && env("UPSTASH_REDIS_REST_TOKEN"));
}

function disableRedis() {
  redisAvailable = false;
  redis = null;
}

export async function rateLimit(key: string, limit: number, windowSeconds: number) {
  if (!hasRedis()) return { allowed: true, remaining: limit, configured: false };
  try {
    const client = getRedis();
    const namespacedKey = `musema:rate:${key}`;
    const count = await client.incr(namespacedKey);
    if (count === 1) await client.expire(namespacedKey, windowSeconds);
    return { allowed: count <= limit, remaining: Math.max(0, limit - count), configured: true };
  } catch {
    disableRedis();
    return { allowed: true, remaining: limit, configured: false };
  }
}

export async function cached<T>(key: string, ttlSeconds: number, loader: () => Promise<T>) {
  if (!hasRedis()) return loader();
  const client = getRedis();
  try {
    const cachedValue = await client.get<T>(`musema:cache:${key}`);
    if (cachedValue !== null) return cachedValue;
  } catch {
    disableRedis();
    return loader();
  }
  const value = await loader();
  try { await client.set(`musema:cache:${key}`, value, { ex: ttlSeconds }); } catch { disableRedis(); }
  return value;
}

export async function invalidateCache(...keys: string[]) {
  if (!hasRedis() || keys.length === 0) return;
  try { await getRedis().del(...keys.map((key) => `musema:cache:${key}`)); } catch { disableRedis(); }
}
