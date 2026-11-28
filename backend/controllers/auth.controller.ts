import crypto from "crypto";
import type { CookieOptions, Request, Response } from "express";
import User from "../models/userModel.js";
import Otp from "../models/otpModel.js";
import OtpRateLimit from "../models/otpRateLimitModel.js";
import { verifyGoogleIdToken } from "../config/firebaseAdmin.js";
import { sendLoginOtpEmail } from "../config/Mail.js";
import { sendLoginOtpSms } from "../config/sms.js";
import { genToken } from "../config/token.js";

const isProduction = process.env.NODE_ENV === "production";
const OTP_EXPIRY_MS = 5 * 60 * 1000;
const COOLDOWN_MS = 60 * 1000;
const HOUR_WINDOW_MS = 60 * 60 * 1000;
const MAX_OTPS_PER_HOUR = 5;
const MAX_VERIFY_ATTEMPTS = 3;

const getCookieOptions = (): CookieOptions => ({
  httpOnly: true,
  secure: isProduction,
  sameSite: isProduction ? "none" : "lax",
  maxAge: 7 * 24 * 60 * 60 * 1000,
});

const getClearCookieOptions = (): CookieOptions => ({
  httpOnly: true,
  secure: isProduction,
  sameSite: isProduction ? "none" : "lax",
});

const hashOtp = (otp: string): string => {
  const secret = process.env.OTP_HMAC_SECRET || process.env.JWT_SECRET || "";
  return crypto.createHmac("sha256", secret).update(otp).digest("hex");
};

const verifyOtpHash = (inputOtp: string, storedHash: string): boolean => {
  const candidate = Buffer.from(hashOtp(inputOtp), "hex");
  const expected = Buffer.from(storedHash, "hex");
  if (candidate.length !== expected.length) return false;
  return crypto.timingSafeEqual(candidate, expected);
};

const normalizePhone = (raw: string): string | null => {
  const cleaned = raw.trim().replace(/[\s-]/g, "");
  if (/^\+[1-9]\d{7,14}$/.test(cleaned)) return cleaned;
  if (/^[6-9]\d{9}$/.test(cleaned)) return `+91${cleaned}`;
  return null;
};

const checkAndUpdateRateLimit = async (
  key: string
): Promise<{ allowed: boolean; retryAfterSec?: number; message?: string }> => {
  const now = new Date();
  const record = await OtpRateLimit.findOne({ key });

  if (!record || record.windowExpiresAt.getTime() <= now.getTime()) {
    await OtpRateLimit.findOneAndUpdate(
      { key },
      {
        key,
        count: 1,
        lastSentAt: now,
        windowExpiresAt: new Date(now.getTime() + HOUR_WINDOW_MS),
      },
      { upsert: true, new: true }
    );
    return { allowed: true };
  }

  const elapsedSinceLast = now.getTime() - record.lastSentAt.getTime();
  if (elapsedSinceLast < COOLDOWN_MS) {
    const retryAfterSec = Math.ceil((COOLDOWN_MS - elapsedSinceLast) / 1000);
    return {
      allowed: false,
      retryAfterSec,
      message: `Kripya ${retryAfterSec} second baad dubara OTP bhejein.`,
    };
  }

  if (record.count >= MAX_OTPS_PER_HOUR) {
    const retryAfterSec = Math.ceil(
      (record.windowExpiresAt.getTime() - now.getTime()) / 1000
    );
    return {
      allowed: false,
      retryAfterSec,
      message: "1 ghante mein maximum 5 OTP limit poori ho chuki hai.",
    };
  }

  record.count += 1;
  record.lastSentAt = now;
  await record.save();
  return { allowed: true };
};

const issueOtp = async (
  identifier: string,
  channel: "email" | "phone"
): Promise<string> => {
  await Otp.updateMany({ identifier, channel, used: false }, { used: true });

  const otp = crypto.randomInt(1000, 10000).toString();
  await Otp.create({
    identifier,
    channel,
    otpHash: hashOtp(otp),
    attempts: 0,
    used: false,
    expiresAt: new Date(Date.now() + OTP_EXPIRY_MS),
  });
  return otp;
};

const verifyStoredOtp = async (
  identifier: string,
  channel: "email" | "phone",
  otp: string
): Promise<{ ok: true } | { ok: false; status: number; message: string }> => {
  const record = await Otp.findOne({ identifier, channel, used: false }).sort({
    createdAt: -1,
  });

  if (!record || record.expiresAt.getTime() < Date.now()) {
    return {
      ok: false,
      status: 400,
      message: "OTP expire ho chuka hai ya invalid hai.",
    };
  }

  if (record.attempts >= MAX_VERIFY_ATTEMPTS) {
    record.used = true;
    await record.save();
    return {
      ok: false,
      status: 429,
      message: "3 galat attempts ho chuke hain. Naya OTP maangein.",
    };
  }

  const isMatch = verifyOtpHash(otp.trim(), record.otpHash);
  if (!isMatch) {
    record.attempts += 1;
    if (record.attempts >= MAX_VERIFY_ATTEMPTS) {
      record.used = true;
    }
    await record.save();

    const remaining = MAX_VERIFY_ATTEMPTS - record.attempts;
    return {
      ok: false,
      status: 400,
      message:
        remaining > 0
          ? `Galat OTP. ${remaining} attempt bache hain.`
          : "3 galat attempts ho chuke hain. Naya OTP maangein.",
    };
  }

  record.used = true;
  await record.save();
  return { ok: true };
};

// 1. Google Login (existing users only)
export const googleLogin = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { idToken } = req.body as { idToken?: string };
    if (!idToken) {
      res.status(400).json({ message: "Google ID token required" });
      return;
    }

    const decoded = await verifyGoogleIdToken(idToken);
    if (!decoded.email || !decoded.email_verified) {
      res.status(401).json({ message: "Verified Google email required" });
      return;
    }

    const user = await User.findOne({
      email: decoded.email.toLowerCase().trim(),
    }).select("-password");

    if (!user) {
      res.status(404).json({ message: "Account nahi mila" });
      return;
    }

    const token = genToken(user._id);
    res.cookie("token", token, getCookieOptions());
    res.status(200).json(user);
  } catch (error: unknown) {
    console.error("Google login error:", error);
    res.status(401).json({ message: "Google token verification failed" });
  }
};

// 2A. Email OTP Send (existing users only)
export const sendEmailLoginOtp = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const email = (req.body as { email?: string }).email?.toLowerCase().trim();
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      res.status(400).json({ message: "Valid email enter karein" });
      return;
    }

    const user = await User.findOne({ email });
    if (!user) {
      res.status(404).json({ message: "Account nahi mila" });
      return;
    }

    const rate = await checkAndUpdateRateLimit(`email:${email}`);
    if (!rate.allowed) {
      res.status(429).json({
        message: rate.message,
        retryAfterSec: rate.retryAfterSec,
      });
      return;
    }

    const otp = await issueOtp(email, "email");
    await sendLoginOtpEmail(email, otp);

    res
      .status(200)
      .json({ message: "4-digit OTP email par bhej diya gaya hai." });
  } catch (error: unknown) {
    console.error("Send email OTP error:", error);
    res.status(500).json({ message: "Email OTP bhejne mein error aaya" });
  }
};

// 2B. Email OTP Verify & Login
export const verifyEmailLoginOtp = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { email: rawEmail, otp } = req.body as {
      email?: string;
      otp?: string;
    };
    const email = rawEmail?.toLowerCase().trim();
    if (!email || !otp || !/^\d{4}$/.test(otp.trim())) {
      res.status(400).json({ message: "Email aur 4-digit OTP required hai" });
      return;
    }

    const user = await User.findOne({ email }).select("-password");
    if (!user) {
      res.status(404).json({ message: "Account nahi mila" });
      return;
    }

    const check = await verifyStoredOtp(email, "email", otp);
    if (!check.ok) {
      res.status(check.status).json({ message: check.message });
      return;
    }

    const token = genToken(user._id);
    res.cookie("token", token, getCookieOptions());
    res.status(200).json(user);
  } catch (error: unknown) {
    console.error("Verify email OTP error:", error);
    res.status(500).json({ message: "OTP verify karne mein error aaya" });
  }
};

// 3A. Phone OTP Send (existing users only)
export const sendPhoneLoginOtp = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const rawPhone = (req.body as { phone?: string }).phone || "";
    const phone = normalizePhone(rawPhone);
    if (!phone) {
      res.status(400).json({ message: "Valid phone number enter karein" });
      return;
    }

    const user = await User.findOne({ phone });
    if (!user) {
      res.status(404).json({ message: "Account nahi mila" });
      return;
    }

    const rate = await checkAndUpdateRateLimit(`phone:${phone}`);
    if (!rate.allowed) {
      res.status(429).json({
        message: rate.message,
        retryAfterSec: rate.retryAfterSec,
      });
      return;
    }

    const otp = await issueOtp(phone, "phone");
    await sendLoginOtpSms(phone, otp);

    res
      .status(200)
      .json({ message: "4-digit OTP SMS se bhej diya gaya hai." });
  } catch (error: unknown) {
    console.error("Send phone OTP error:", error);
    res.status(500).json({ message: "SMS OTP bhejne mein error aaya" });
  }
};

// 3B. Phone OTP Verify & Login
export const verifyPhoneLoginOtp = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { phone: rawPhone, otp } = req.body as {
      phone?: string;
      otp?: string;
    };
    const phone = normalizePhone(rawPhone || "");
    if (!phone || !otp || !/^\d{4}$/.test(otp.trim())) {
      res.status(400).json({ message: "Phone aur 4-digit OTP required hai" });
      return;
    }

    const user = await User.findOne({ phone }).select("-password");
    if (!user) {
      res.status(404).json({ message: "Account nahi mila" });
      return;
    }

    const check = await verifyStoredOtp(phone, "phone", otp);
    if (!check.ok) {
      res.status(check.status).json({ message: check.message });
      return;
    }

    const token = genToken(user._id);
    res.cookie("token", token, getCookieOptions());
    res.status(200).json(user);
  } catch (error: unknown) {
    console.error("Verify phone OTP error:", error);
    res.status(500).json({ message: "OTP verify karne mein error aaya" });
  }
};

export const logOut = (_req: Request, res: Response): void => {
  res.clearCookie("token", getClearCookieOptions());
  res.status(200).json({ message: "logOut Successfully" });
};
