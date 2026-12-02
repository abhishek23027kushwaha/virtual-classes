import { Redis, type RedisOptions } from "ioredis";

export class RedisUnavailableError extends Error {
  constructor(message = "Redis service is unavailable") {
    super(message);
    this.name = "RedisUnavailableError";
  }
}

let redisClient: Redis | null = null;
let lastErrorLoggedAt = 0;

function sanitizeRedisError(err: unknown): string {
  const raw = err instanceof Error ? err.message : String(err);
  return raw.replace(/rediss?:\/\/[^@\s]+@/gi, "redis://***@");
}

export function createRedisClient(redisUrl: string): Redis {
  const options: RedisOptions = {
    lazyConnect: true,
    enableOfflineQueue: false,
    maxRetriesPerRequest: 1,
    connectTimeout: 5000,
    retryStrategy: (times: number) => Math.min(times * 250, 3000),
  };

  if (redisUrl.startsWith("rediss://")) {
    options.tls = {};
  }

  const client = new Redis(redisUrl, options);

  client.on("ready", () => {
    console.log("Redis Connected ✅");
  });

  client.on("error", (err: unknown) => {
    const now = Date.now();
    if (now - lastErrorLoggedAt > 10_000) {
      lastErrorLoggedAt = now;
      console.error("Redis Connection Error ❌", sanitizeRedisError(err));
    }
  });

  return client;
}

export async function connectRedis(): Promise<void> {
  const redisUrl = process.env.REDIS_URL?.trim();
  if (!redisUrl) {
    console.warn("REDIS_URL not configured; OTP endpoints will return 503.");
    return;
  }

  if (!redisClient) {
    redisClient = createRedisClient(redisUrl);
  }

  if (
    redisClient.status === "ready" ||
    redisClient.status === "connecting" ||
    redisClient.status === "connect"
  ) {
    return;
  }

  try {
    await redisClient.connect();
  } catch (error: unknown) {
    console.error("Redis Startup Connect Error ❌", sanitizeRedisError(error));
  }
}

export function getRedisClient(): Redis {
  if (!redisClient) {
    const redisUrl = process.env.REDIS_URL?.trim();
    if (!redisUrl) {
      throw new RedisUnavailableError("Redis is not configured");
    }
    redisClient = createRedisClient(redisUrl);
    void redisClient.connect().catch(() => {});
  }

  if (redisClient.status !== "ready") {
    throw new RedisUnavailableError("Redis connection is not ready");
  }

  return redisClient;
}

export function setRedisClient(client: Redis | null): void {
  redisClient = client;
}

export async function disconnectRedis(): Promise<void> {
  if (!redisClient) return;
  const current = redisClient;
  redisClient = null;
  try {
    if (current.status === "ready") {
      await current.quit();
    } else {
      current.disconnect(false);
    }
  } catch {
    current.disconnect(false);
  }
}
