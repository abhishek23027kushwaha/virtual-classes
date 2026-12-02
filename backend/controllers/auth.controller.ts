import type { CookieOptions, Request, Response } from "express";
import User from "../models/userModel.js";
import { verifyGoogleIdToken } from "../config/firebaseAdmin.js";
import { sendLoginOtpEmail } from "../config/Mail.js";
import { genToken } from "../config/token.js";
import { RedisUnavailableError } from "../config/redis.js";
import {
  checkAndConsumeOtpRateLimit,
  deleteEmailOtp,
  generateSixDigitOtp,
  normalizeEmail,
  storeEmailOtp,
  verifyStoredEmailOtp,
} from "../services/otp.service.js";

const isProduction = process.env.NODE_ENV === "production";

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
      email: normalizeEmail(decoded.email),
    }).select("-password");

    if (!user) {
      res.status(404).json({ message: "Account nahi mila" });
      return;
    }

    const token = genToken(user._id);
    res.cookie("token", token, getCookieOptions());
    res.status(200).json(user);
  } catch {
    console.error("Google login error: token verification failed");
    res.status(401).json({ message: "Google token verification failed" });
  }
};

// 2A. Email OTP Send (existing users only)
export const sendEmailLoginOtp = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const rawEmail = (req.body as { email?: string }).email;
    const email = rawEmail ? normalizeEmail(rawEmail) : "";
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      res.status(400).json({ message: "Valid email enter karein" });
      return;
    }

    const user = await User.findOne({ email });
    if (!user) {
      res.status(404).json({ message: "Account nahi mila" });
      return;
    }

    const rate = await checkAndConsumeOtpRateLimit(email);
    if (!rate.allowed) {
      if (rate.retryAfterSec) {
        res.setHeader("Retry-After", String(rate.retryAfterSec));
      }
      res.status(429).json({
        message: rate.message,
        retryAfterSec: rate.retryAfterSec,
      });
      return;
    }

    const otp = generateSixDigitOtp();
    await storeEmailOtp(email, otp);

    try {
      await sendLoginOtpEmail(email, otp);
    } catch {
      await deleteEmailOtp(email);
      console.error("Email delivery failed while sending login OTP");
      res.status(500).json({ message: "Email OTP bhejne mein error aaya" });
      return;
    }

    res
      .status(200)
      .json({ message: "6-digit OTP email par bhej diya gaya hai." });
  } catch (error: unknown) {
    if (error instanceof RedisUnavailableError) {
      res.status(503).json({
        message: "OTP service temporarily unavailable. Please try again shortly.",
      });
      return;
    }
    console.error("Send email OTP failed with internal error");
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
    const email = rawEmail ? normalizeEmail(rawEmail) : "";
    if (!email || !otp || !/^\d{6}$/.test(otp.trim())) {
      res.status(400).json({ message: "Email aur 6-digit OTP required hai" });
      return;
    }

    const user = await User.findOne({ email }).select("-password");
    if (!user) {
      res.status(404).json({ message: "Account nahi mila" });
      return;
    }

    const check = await verifyStoredEmailOtp(email, otp);
    if (!check.ok) {
      res.status(check.status).json({ message: check.message });
      return;
    }

    const token = genToken(user._id);
    res.cookie("token", token, getCookieOptions());
    res.status(200).json(user);
  } catch (error: unknown) {
    if (error instanceof RedisUnavailableError) {
      res.status(503).json({
        message: "OTP service temporarily unavailable. Please try again shortly.",
      });
      return;
    }
    console.error("Verify email OTP failed with internal error");
    res.status(500).json({ message: "OTP verify karne mein error aaya" });
  }
};

export const logOut = (_req: Request, res: Response): void => {
  res.clearCookie("token", getClearCookieOptions());
  res.status(200).json({ message: "logOut Successfully" });
};
