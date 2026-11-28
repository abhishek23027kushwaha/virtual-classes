import type { CookieOptions, NextFunction, Request, Response } from "express";
import jwt, { type JwtPayload } from "jsonwebtoken";

const isProduction = process.env.NODE_ENV === "production";
const clearCookieOptions: CookieOptions = {
  httpOnly: true,
  secure: isProduction,
  sameSite: isProduction ? "none" : "lax",
};

interface AuthTokenPayload extends JwtPayload {
  userId?: string;
}

const isAuth = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { token } = req.cookies as { token?: string };

    if (!token) {
      res.status(401).json({ message: "No token, authorization denied" });
      return;
    }

    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET as string
    ) as AuthTokenPayload;

    if (!decoded || typeof decoded === "string" || !decoded.userId) {
      res.clearCookie("token", clearCookieOptions);
      res.status(401).json({ message: "Token is not valid" });
      return;
    }

    req.userId = decoded.userId;
    next();
  } catch (error: unknown) {
    res.clearCookie("token", clearCookieOptions);
    res.status(401).json({ message: "Token verification failed" });
  }
};

export default isAuth;
