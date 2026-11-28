import jwt from "jsonwebtoken";
import { Types } from "mongoose";

export const genToken = async (
  userId: string | Types.ObjectId
): Promise<string | undefined> => {
  try {
    const token = jwt.sign({ userId }, process.env.JWT_SECRET as string, {
      expiresIn: "7d",
    });
    return token;
  } catch (error: unknown) {
    console.log("token error");
  }
};
