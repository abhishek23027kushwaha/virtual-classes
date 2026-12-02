import crypto from "crypto";
import { getRedisClient, RedisUnavailableError } from "../config/redis.js";

export const OTP_EXPIRY_SECONDS = 300; // 5 minutes
export const RATE_LIMIT_MINUTE_MAX = 1;
export const RATE_LIMIT_MINUTE_SECONDS = 60;
export const RATE_LIMIT_HOUR_MAX = 5;
export const RATE_LIMIT_HOUR_SECONDS = 3600;
export const MAX_VERIFY_ATTEMPTS = 3;

const LOCK_TTL_MS = 3000;
const LOCK_WAIT_TIMEOUT_MS = 600;
const LOCK_RETRY_DELAY_MS = 15;

export function normalizeEmail(email: string): string {
  return email.toLowerCase().trim();
}

export function getOtpKey(email: string): string {
  return `otp:email:${normalizeEmail(email)}`;
}

export function getMinuteRateLimitKey(email: string): string {
  return `otp:ratelimit:minute:${normalizeEmail(email)}`;
}

export function getHourRateLimitKey(email: string): string {
  return `otp:ratelimit:hour:${normalizeEmail(email)}`;
}

function getLockKey(email: string): string {
  return `otp:lock:email:${normalizeEmail(email)}`;
}

export function generateSixDigitOtp(): string {
  return crypto.randomInt(100000, 1000000).toString();
}

function getHmacSecret(): string {
  const secret = process.env.OTP_HMAC_SECRET || process.env.JWT_SECRET;
  if (!secret) {
    throw new Error("OTP_HMAC_SECRET is not configured");
  }
  return secret;
}

export function hashOtp(otp: string): string {
  return crypto
    .createHmac("sha256", getHmacSecret())
    .update(otp)
    .digest("hex");
}

export function verifyOtpHashTimingSafe(
  inputOtp: string,
  storedHash: string
): boolean {
  const candidateHex = hashOtp(inputOtp);
  if (!/^[0-9a-f]+$/i.test(storedHash)) {
    return false;
  }
  const candidate = Buffer.from(candidateHex, "hex");
  const expected = Buffer.from(storedHash, "hex");
  if (candidate.length === 0 || candidate.length !== expected.length) {
    return false;
  }
  return crypto.timingSafeEqual(candidate, expected);
}

// Atomic Lua rate limiter: checks both minute (1/60s) and hour (5/3600s) before incrementing.
// Rejected requests never increment counters or reset existing TTLs.
const CHECK_RATE_LIMIT_LUA = `
local minKey = KEYS[1]
local hourKey = KEYS[2]
local maxMin = tonumber(ARGV[1])
local minWindow = tonumber(ARGV[2])
local maxHour = tonumber(ARGV[3])
local hourWindow = tonumber(ARGV[4])

local minCount = tonumber(redis.call('GET', minKey) or '0')
if minCount >= maxMin then
  local ttl = redis.call('TTL', minKey)
  if ttl < 1 then ttl = minWindow end
  return {0, 'minute', ttl}
end

local hourCount = tonumber(redis.call('GET', hourKey) or '0')
if hourCount >= maxHour then
  local ttl = redis.call('TTL', hourKey)
  if ttl < 1 then ttl = hourWindow end
  return {0, 'hour', ttl}
end

local newMin = redis.call('INCR', minKey)
if newMin == 1 then
  redis.call('EXPIRE', minKey, minWindow)
end

local newHour = redis.call('INCR', hourKey)
if newHour == 1 then
  redis.call('EXPIRE', hourKey, hourWindow)
end

return {1, 'ok', 0}
`;

// Atomic OTP overwrite so any previously generated OTP is immediately invalidated.
const STORE_OTP_LUA = `
local otpKey = KEYS[1]
local otpHash = ARGV[1]
local ttlSeconds = tonumber(ARGV[2])

redis.call('DEL', otpKey)
redis.call('HSET', otpKey, 'hash', otpHash, 'attempts', '0')
redis.call('EXPIRE', otpKey, ttlSeconds)
return 1
`;

const RELEASE_LOCK_LUA = `
if redis.call('GET', KEYS[1]) == ARGV[1] then
  return redis.call('DEL', KEYS[1])
end
return 0
`;

function rethrowIfRedisError(error: unknown): never {
  if (error instanceof RedisUnavailableError) {
    throw error;
  }
  const msg = error instanceof Error ? error.message : String(error);
  if (
    /connection is closed|not connected|ECONNREFUSED|ETIMEDOUT|ENOTFOUND|Stream isn't writeable|Command timed out|Redis connection/i.test(
      msg
    )
  ) {
    throw new RedisUnavailableError("Redis service is unavailable");
  }
  throw error;
}

export interface RateLimitResult {
  allowed: boolean;
  retryAfterSec?: number;
  message?: string;
}

export async function checkAndConsumeOtpRateLimit(
  email: string
): Promise<RateLimitResult> {
  const client = getRedisClient();
  const minKey = getMinuteRateLimitKey(email);
  const hourKey = getHourRateLimitKey(email);

  try {
    const res = (await client.eval(
      CHECK_RATE_LIMIT_LUA,
      2,
      minKey,
      hourKey,
      String(RATE_LIMIT_MINUTE_MAX),
      String(RATE_LIMIT_MINUTE_SECONDS),
      String(RATE_LIMIT_HOUR_MAX),
      String(RATE_LIMIT_HOUR_SECONDS)
    )) as [number, string, number];

    const allowed = Number(res[0]) === 1;
    if (allowed) {
      return { allowed: true };
    }

    const limitType = res[1];
    const retryAfterSec = Math.max(1, Number(res[2]) || 1);
    const message =
      limitType === "minute"
        ? `Please wait ${retryAfterSec} second${retryAfterSec === 1 ? "" : "s"} before requesting another OTP.`
        : `Hourly OTP limit (${RATE_LIMIT_HOUR_MAX}/hour) reached. Try again in ${Math.ceil(
            retryAfterSec / 60
          )} minute(s).`;

    return { allowed: false, retryAfterSec, message };
  } catch (error: unknown) {
    return rethrowIfRedisError(error);
  }
}

export async function storeEmailOtp(
  email: string,
  otp: string,
  ttlSeconds = OTP_EXPIRY_SECONDS
): Promise<void> {
  const client = getRedisClient();
  const otpKey = getOtpKey(email);
  const otpHash = hashOtp(otp);

  try {
    await client.eval(STORE_OTP_LUA, 1, otpKey, otpHash, String(ttlSeconds));
  } catch (error: unknown) {
    rethrowIfRedisError(error);
  }
}

export async function deleteEmailOtp(email: string): Promise<void> {
  try {
    const client = getRedisClient();
    await client.del(getOtpKey(email));
  } catch (error: unknown) {
    if (error instanceof RedisUnavailableError) return;
    console.error("Failed to cleanup OTP key from Redis");
  }
}

export type VerifyOtpResult =
  | { ok: true }
  | { ok: false; status: 400 | 404; message: string };

async function acquireEmailVerifyLock(
  lockKey: string,
  token: string
): Promise<boolean> {
  const client = getRedisClient();
  const deadline = Date.now() + LOCK_WAIT_TIMEOUT_MS;

  while (Date.now() <= deadline) {
    const acquired = await client.set(
      lockKey,
      token,
      "PX",
      LOCK_TTL_MS,
      "NX"
    );
    if (acquired === "OK") {
      return true;
    }
    await new Promise((resolve) => setTimeout(resolve, LOCK_RETRY_DELAY_MS));
  }

  return false;
}

export async function verifyStoredEmailOtp(
  email: string,
  otp: string
): Promise<VerifyOtpResult> {
  const client = getRedisClient();
  const otpKey = getOtpKey(email);
  const lockKey = getLockKey(email);
  const lockToken = crypto.randomBytes(16).toString("hex");

  let lockAcquired = false;
  try {
    lockAcquired = await acquireEmailVerifyLock(lockKey, lockToken);
    if (!lockAcquired) {
      return {
        ok: false,
        status: 404,
        message: "OTP not found or has expired.",
      };
    }

    const record = await client.hgetall(otpKey);
    if (!record || !record.hash) {
      return {
        ok: false,
        status: 404,
        message: "OTP not found or has expired.",
      };
    }

    const currentAttempts = Number.parseInt(record.attempts ?? "0", 10) || 0;
    if (currentAttempts >= MAX_VERIFY_ATTEMPTS) {
      await client.del(otpKey);
      return {
        ok: false,
        status: 400,
        message: "Maximum 3 incorrect attempts exceeded. Please request a new OTP.",
      };
    }

    const isMatch = verifyOtpHashTimingSafe(otp.trim(), record.hash);
    if (isMatch) {
      await client.del(otpKey);
      return { ok: true };
    }

    const nextAttempts = await client.hincrby(otpKey, "attempts", 1);
    if (nextAttempts >= MAX_VERIFY_ATTEMPTS) {
      await client.del(otpKey);
      return {
        ok: false,
        status: 400,
        message:
          "Invalid OTP. Maximum 3 incorrect attempts reached. Please request a new OTP.",
      };
    }

    const remaining = MAX_VERIFY_ATTEMPTS - nextAttempts;
    return {
      ok: false,
      status: 400,
      message: `Invalid OTP. ${remaining} attempt${
        remaining === 1 ? "" : "s"
      } remaining.`,
    };
  } catch (error: unknown) {
    return rethrowIfRedisError(error);
  } finally {
    if (lockAcquired) {
      await client.eval(RELEASE_LOCK_LUA, 1, lockKey, lockToken).catch(() => {});
    }
  }
}
