import jwt from "jsonwebtoken";
import { Types } from "mongoose";

export const genToken = (userId: string | Types.ObjectId): string => {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error("JWT_SECRET is not configured");
  }
  return jwt.sign({ userId: String(userId) }, secret, { expiresIn: "7d" });
};
