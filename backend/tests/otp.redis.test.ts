import assert from "node:assert/strict";
import { after, before, beforeEach, describe, it, mock } from "node:test";
import type { Request, Response } from "express";
import { Redis } from "ioredis";
import {
  connectRedis,
  disconnectRedis,
  setRedisClient,
} from "../config/redis.js";
import { transporter } from "../config/Mail.js";
import User from "../models/userModel.js";
import {
  sendEmailLoginOtp,
  verifyEmailLoginOtp,
} from "../controllers/auth.controller.js";
import {
  getHourRateLimitKey,
  getMinuteRateLimitKey,
  getOtpKey,
  hashOtp,
  storeEmailOtp,
  verifyStoredEmailOtp,
} from "../services/otp.service.js";

const TEST_REDIS_URL = process.env.TEST_REDIS_URL || "redis://127.0.0.1:6379";

interface MockResponseState {
  statusCode: number;
  body: Record<string, unknown> | null;
  headers: Record<string, string>;
  cookies: Record<string, unknown>;
}

function createMockRes(): { res: Response; state: MockResponseState } {
  const state: MockResponseState = {
    statusCode: 200,
    body: null,
    headers: {},
    cookies: {},
  };

  const res = {
    status(code: number) {
      state.statusCode = code;
      return this;
    },
    json(payload: Record<string, unknown>) {
      state.body = payload;
      return this;
    },
    setHeader(name: string, value: string) {
      state.headers[name.toLowerCase()] = String(value);
      return this;
    },
    cookie(name: string, val: unknown) {
      state.cookies[name] = val;
      return this;
    },
    clearCookie() {
      return this;
    },
  } as unknown as Response;

  return { res, state };
}

function mockExistingUser(email: string) {
  return mock.method(User, "findOne", ((query: { email?: string }) => {
    const normalized = query?.email?.toLowerCase().trim();
    const matched =
      normalized === email
        ? {
            _id: "507f1f77bcf86cd799439011",
            name: "Test User",
            email,
            role: "student",
          }
        : null;

    return {
      select: async () => matched,
      then: (
        resolve: (value: unknown) => unknown,
        reject?: (reason: unknown) => unknown
      ) => Promise.resolve(matched).then(resolve, reject),
    };
  }) as unknown as typeof User.findOne);
}

describe("Redis OTP Storage, Rate Limiting & Auth Security", () => {
  let redis: Redis;
  const email = "student.test@example.com";

  before(async () => {
    process.env.OTP_HMAC_SECRET = "test_otp_hmac_secret_value_32chars";
    process.env.JWT_SECRET = "test_jwt_secret_value_32chars";
    process.env.REDIS_URL = TEST_REDIS_URL;

    redis = new Redis(TEST_REDIS_URL, {
      lazyConnect: true,
      enableOfflineQueue: false,
      maxRetriesPerRequest: 1,
      connectTimeout: 5000,
      retryStrategy: () => null,
    });
    redis.on("error", () => {});

    await redis.connect();
    await redis.ping();
    setRedisClient(redis);
  });

  beforeEach(async () => {
    setRedisClient(redis);
    mock.restoreAll();
    await redis.del(
      getOtpKey(email),
      getMinuteRateLimitKey(email),
      getHourRateLimitKey(email),
      `otp:lock:email:${email}`
    );
  });

  after(async () => {
    mock.restoreAll();
    process.env.REDIS_URL = TEST_REDIS_URL;
    if (redis.status === "ready") {
      await redis.del(
        getOtpKey(email),
        getMinuteRateLimitKey(email),
        getHourRateLimitKey(email),
        `otp:lock:email:${email}`
      );
      await redis.quit().catch(() => {});
    }
    setRedisClient(null);
    redis.disconnect();
  });

  it("1. Generates 6-digit OTP, stores only HMAC-SHA256 hash in Redis (EX 300), and delivers email", async () => {
    mockExistingUser(email);
    let sentOtp = "";
    mock.method(transporter, "sendMail", async (mail: { html?: string }) => {
      const match = mail.html?.match(/\b(\d{6})\b/);
      sentOtp = match?.[1] ?? "";
      return { accepted: [email] };
    });

    const { res, state } = createMockRes();
    await sendEmailLoginOtp(
      { body: { email: "  Student.Test@Example.COM  " } } as Request,
      res
    );

    assert.equal(state.statusCode, 200);
    assert.match(sentOtp, /^\d{6}$/);

    const stored = await redis.hgetall(getOtpKey(email));
    assert.equal(stored.hash, hashOtp(sentOtp));
    assert.notEqual(stored.hash, sentOtp);
    assert.equal(stored.attempts, "0");

    const ttl = await redis.ttl(getOtpKey(email));
    assert.ok(ttl > 290 && ttl <= 300, `Expected TTL ~300s, got ${ttl}`);
  });

  it("2. Verifies valid OTP, issues JWT cookie, and deletes OTP from Redis", async () => {
    mockExistingUser(email);
    let sentOtp = "";
    mock.method(transporter, "sendMail", async (mail: { html?: string }) => {
      sentOtp = mail.html?.match(/\b(\d{6})\b/)?.[1] ?? "";
      return { accepted: [email] };
    });

    const sendCall = createMockRes();
    await sendEmailLoginOtp({ body: { email } } as Request, sendCall.res);
    assert.equal(sendCall.state.statusCode, 200);

    const verifyCall = createMockRes();
    await verifyEmailLoginOtp(
      { body: { email, otp: sentOtp } } as Request,
      verifyCall.res
    );

    assert.equal(verifyCall.state.statusCode, 200);
    assert.ok(verifyCall.state.cookies.token, "Expected HTTP-only token cookie");
    const existsAfter = await redis.exists(getOtpKey(email));
    assert.equal(existsAfter, 0);
  });

  it("3. Rejects wrong OTP with 400 and increments attempts atomically", async () => {
    mockExistingUser(email);
    await storeEmailOtp(email, "654321");

    const verifyCall = createMockRes();
    await verifyEmailLoginOtp(
      { body: { email, otp: "111111" } } as Request,
      verifyCall.res
    );

    assert.equal(verifyCall.state.statusCode, 400);
    const stored = await redis.hgetall(getOtpKey(email));
    assert.equal(stored.attempts, "1");
  });

  it("4. Invalidates and removes OTP after 3 incorrect attempts", async () => {
    mockExistingUser(email);
    await storeEmailOtp(email, "654321");

    for (let i = 0; i < 3; i++) {
      const attempt = createMockRes();
      await verifyEmailLoginOtp(
        { body: { email, otp: "000000" } } as Request,
        attempt.res
      );
      assert.equal(attempt.state.statusCode, 400);
    }

    assert.equal(await redis.exists(getOtpKey(email)), 0);

    // Subsequent try with the real OTP must fail cleanly with 404
    const retryAfterLock = createMockRes();
    await verifyEmailLoginOtp(
      { body: { email, otp: "654321" } } as Request,
      retryAfterLock.res
    );
    assert.equal(retryAfterLock.state.statusCode, 404);
  });

  it("5. Expires OTP automatically based on Redis TTL", async () => {
    await storeEmailOtp(email, "123456", 1);
    assert.equal(await redis.exists(getOtpKey(email)), 1);

    await new Promise((resolve) => setTimeout(resolve, 1200));

    assert.equal(await redis.exists(getOtpKey(email)), 0);
    const res = await verifyStoredEmailOtp(email, "123456");
    assert.equal(res.ok, false);
    if (!res.ok) {
      assert.equal(res.status, 404);
    }
  });

  it("6. Invalidates previous OTP immediately when a new OTP is generated", async () => {
    await storeEmailOtp(email, "111222");
    await storeEmailOtp(email, "333444");

    const oldAttempt = await verifyStoredEmailOtp(email, "111222");
    assert.equal(oldAttempt.ok, false);

    const newAttempt = await verifyStoredEmailOtp(email, "333444");
    assert.equal(newAttempt.ok, true);
  });

  it("7. Prevents OTP replay attacks after successful verification", async () => {
    mockExistingUser(email);
    await storeEmailOtp(email, "778899");

    const first = createMockRes();
    await verifyEmailLoginOtp(
      { body: { email, otp: "778899" } } as Request,
      first.res
    );
    assert.equal(first.state.statusCode, 200);

    const replay = createMockRes();
    await verifyEmailLoginOtp(
      { body: { email, otp: "778899" } } as Request,
      replay.res
    );
    assert.equal(replay.state.statusCode, 404);
  });

  it("8. Ensures two simultaneous verification requests cannot both succeed", async () => {
    mockExistingUser(email);
    await storeEmailOtp(email, "990011");

    const callA = createMockRes();
    const callB = createMockRes();

    await Promise.all([
      verifyEmailLoginOtp({ body: { email, otp: "990011" } } as Request, callA.res),
      verifyEmailLoginOtp({ body: { email, otp: "990011" } } as Request, callB.res),
    ]);

    const statuses = [callA.state.statusCode, callB.state.statusCode].sort();
    assert.deepEqual(statuses, [200, 404]);
  });

  it("9. Blocks >1 OTP request within 60 seconds with 429 and keeps hourly counter intact", async () => {
    mockExistingUser(email);
    mock.method(transporter, "sendMail", async () => ({ accepted: [email] }));

    const first = createMockRes();
    await sendEmailLoginOtp({ body: { email } } as Request, first.res);
    assert.equal(first.state.statusCode, 200);

    const minuteTtlBefore = await redis.ttl(getMinuteRateLimitKey(email));

    const second = createMockRes();
    await sendEmailLoginOtp({ body: { email } } as Request, second.res);
    assert.equal(second.state.statusCode, 429);
    assert.ok(Number(second.state.headers["retry-after"]) > 0);
    assert.equal(await redis.get(getHourRateLimitKey(email)), "1");

    const minuteTtlAfter = await redis.ttl(getMinuteRateLimitKey(email));
    assert.ok(minuteTtlAfter <= minuteTtlBefore);
  });

  it("10. Blocks >5 OTP requests within one hour with 429 and Retry-After", async () => {
    mockExistingUser(email);
    mock.method(transporter, "sendMail", async () => ({ accepted: [email] }));

    for (let i = 1; i <= 5; i++) {
      await redis.del(getMinuteRateLimitKey(email));
      const resWrap = createMockRes();
      await sendEmailLoginOtp({ body: { email } } as Request, resWrap.res);
      assert.equal(resWrap.state.statusCode, 200);
    }

    // Even after minute cooldown clears, 6th request in the same hour is blocked
    await redis.del(getMinuteRateLimitKey(email));
    const sixth = createMockRes();
    await sendEmailLoginOtp({ body: { email } } as Request, sixth.res);
    assert.equal(sixth.state.statusCode, 429);
    assert.ok(Number(sixth.state.headers["retry-after"]) > 0);
    assert.equal(await redis.get(getHourRateLimitKey(email)), "5");
  });

  it("11. Returns 503 when Redis is unavailable without falling back to MongoDB or leaking secrets", async () => {
    mockExistingUser(email);
    const closedClient = new Redis("redis://127.0.0.1:6399", {
      lazyConnect: true,
      enableOfflineQueue: false,
      maxRetriesPerRequest: 0,
      retryStrategy: () => null,
    });
    closedClient.on("error", () => {});
    setRedisClient(closedClient);

    const sendRes = createMockRes();
    await sendEmailLoginOtp({ body: { email } } as Request, sendRes.res);
    assert.equal(sendRes.state.statusCode, 503);
    assert.ok(!JSON.stringify(sendRes.state.body).includes("OTP_HMAC_SECRET"));

    const verifyRes = createMockRes();
    await verifyEmailLoginOtp(
      { body: { email, otp: "123456" } } as Request,
      verifyRes.res
    );
    assert.equal(verifyRes.state.statusCode, 503);

    closedClient.disconnect();
    // Ensure startup connectRedis handles bad URL gracefully without crashing
    process.env.REDIS_URL = "redis://127.0.0.1:6399";
    setRedisClient(null);
    await connectRedis();
    await disconnectRedis();
  });

  it("12. Cleans up active OTP from Redis and returns 500 when email delivery fails", async () => {
    mockExistingUser(email);
    mock.method(transporter, "sendMail", async () => {
      throw new Error("SMTP connection refused");
    });

    const sendRes = createMockRes();
    await sendEmailLoginOtp({ body: { email } } as Request, sendRes.res);

    assert.equal(sendRes.state.statusCode, 500);
    assert.equal(await redis.exists(getOtpKey(email)), 0);
  });
});
