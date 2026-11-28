import express, { type Router } from "express";
import {
  googleLogin,
  logOut,
  sendEmailLoginOtp,
  sendPhoneLoginOtp,
  verifyEmailLoginOtp,
  verifyPhoneLoginOtp,
} from "../controllers/auth.controller.js";

const authRouter: Router = express.Router();

authRouter.post("/google-login", googleLogin);
authRouter.post("/email/send-otp", sendEmailLoginOtp);
authRouter.post("/email/verify-otp", verifyEmailLoginOtp);
authRouter.post("/phone/send-otp", sendPhoneLoginOtp);
authRouter.post("/phone/verify-otp", verifyPhoneLoginOtp);
authRouter.get("/logout", logOut);

export default authRouter;
