import type { NextFunction, Request, Response } from "express";

const isAuth = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  if (req.session?.userId) {
    req.userId = req.session.userId;
    next();
    return;
  }

  res.status(401).json({ message: "No token, authorization denied" });
};

export default isAuth;
