import express, { type Router } from "express";
import {
  googleLogin,
  logOut,
  sendEmailLoginOtp,
  verifyEmailLoginOtp,
} from "../controllers/auth.controller.js";

const authRouter: Router = express.Router();

authRouter.post("/google-login", googleLogin);
authRouter.post("/email/send-otp", sendEmailLoginOtp);
authRouter.post("/email/verify-otp", verifyEmailLoginOtp);
authRouter.get("/logout", logOut);

export default authRouter;
