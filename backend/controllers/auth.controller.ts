import type { CookieOptions, Request, Response } from "express";
import { genToken } from "../config/token.js";
import validator from "validator";
import bcrypt from "bcryptjs";
import User from "../models/userModel.js";
import sendMail from "../config/Mail.js";

const isProduction = process.env.NODE_ENV === "production";

const getCookieOptions = (): CookieOptions => ({
  httpOnly: true,
  secure: isProduction,
  sameSite: isProduction ? "none" : "lax",
  maxAge: 7 * 24 * 60 * 60 * 1000,
});

interface SignUpBody {
  name?: string;
  email?: string;
  password?: string;
  role?: "educator" | "student";
}

interface LoginBody {
  email?: string;
  password?: string;
}

interface SendOtpBody {
  email?: string;
}

interface VerifyOtpBody {
  email?: string;
  otp?: string;
}

interface ResetPasswordBody {
  email?: string;
  password?: string;
}

interface GoogleSignupBody {
  name?: string;
  email?: string;
  role?: "educator" | "student";
  photoUrl?: string;
}

export const signUp = async (req: Request, res: Response): Promise<void> => {
  try {
    let { name, email, password, role } = req.body as SignUpBody;
    if (!name || !email || !password) {
      res.status(400).json({ message: "Please fill all fields" });
      return;
    }
    role = role || "student";
    const existUser = await User.findOne({ email });
    if (existUser) {
      res.status(400).json({ message: "email already exist" });
      return;
    }
    if (!validator.isEmail(email)) {
      res.status(400).json({ message: "Please enter valid Email" });
      return;
    }
    if (password.length < 8) {
      res.status(400).json({ message: "Please enter a Strong Password" });
      return;
    }

    const hashPassword = await bcrypt.hash(password, 10);
    const user = await User.create({
      name,
      email,
      password: hashPassword,
      role,
    });
    const token = await genToken(user._id);
    res.cookie("token", token, getCookieOptions());
    res.status(201).json(user);
  } catch (error: unknown) {
    console.log("signUp error");
    res.status(500).json({ message: `signUp Error ${error}` });
  }
};

export const login = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password } = req.body as LoginBody;
    const user = await User.findOne({ email });
    if (!user) {
      res.status(400).json({ message: "user does not exist" });
      return;
    }
    const isMatch = await bcrypt.compare(
      password as string,
      user.password as string
    );
    if (!isMatch) {
      res.status(400).json({ message: "incorrect Password" });
      return;
    }
    const token = await genToken(user._id);
    res.cookie("token", token, getCookieOptions());
    res.status(200).json(user);
  } catch (error: unknown) {
    console.log("login error");
    res.status(500).json({ message: `login Error ${error}` });
  }
};

export const logOut = async (_req: Request, res: Response): Promise<void> => {
  try {
    await res.clearCookie("token", getCookieOptions());
    res.status(200).json({ message: "logOut Successfully" });
  } catch (error: unknown) {
    res.status(500).json({ message: `logout Error ${error}` });
  }
};

export const sendOtp = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email } = req.body as SendOtpBody;
    console.log(email);
    const user = await User.findOne({ email });
    console.log(user);
    if (!user) {
      res.status(404).json({ message: "User not found" });
      return;
    }
    const otp = Math.floor(1000 + Math.random() * 9000).toString();

    user.resetOtp = otp;
    user.otpExpires = new Date(Date.now() + 5 * 60 * 1000);
    user.isOtpVerifed = false;

    await user.save();
    await sendMail(email as string, otp);
    res.status(200).json({ message: "Email Successfully send" });
  } catch (error: unknown) {
    res.status(500).json({ message: `send otp error ${error}` });
  }
};

export const verifyOtp = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, otp } = req.body as VerifyOtpBody;
    const user = await User.findOne({ email });
    if (
      !user ||
      user.resetOtp != otp ||
      (user.otpExpires ? user.otpExpires.getTime() < Date.now() : false)
    ) {
      res.status(400).json({ message: "Invalid OTP" });
      return;
    }
    user.isOtpVerifed = true;
    user.resetOtp = undefined;
    user.otpExpires = undefined;
    await user.save();
    res.status(200).json({ message: "OTP varified " });
  } catch (error: unknown) {
    res.status(500).json({ message: `Varify otp error ${error}` });
  }
};

export const resetPassword = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { email, password } = req.body as ResetPasswordBody;
    const user = await User.findOne({ email });
    if (!user || !user.isOtpVerifed) {
      res.status(404).json({ message: "OTP verfication required" });
      return;
    }

    const hashPassword = await bcrypt.hash(password as string, 10);
    user.password = hashPassword;
    user.isOtpVerifed = false;
    await user.save();
    res.status(200).json({ message: "Password Reset Successfully" });
  } catch (error: unknown) {
    res.status(500).json({ message: `Reset Password error ${error}` });
  }
};

export const googleSignup = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { name, email, role, photoUrl } = req.body as GoogleSignupBody;
    let user = await User.findOne({ email });

    if (!user) {
      if (!role) {
        res
          .status(400)
          .json({ message: "Role is required for first-time sign up" });
        return;
      }
      user = await User.create({
        name,
        email,
        role,
        photoUrl: photoUrl || "",
      });
    }

    const token = await genToken(user._id);
    res.cookie("token", token, getCookieOptions());
    res.status(200).json(user);
  } catch (error: unknown) {
    console.log(error);
    const message = error instanceof Error ? error.message : String(error);
    res.status(500).json({ message: `Google Sign-In Error: ${message}` });
  }
};
