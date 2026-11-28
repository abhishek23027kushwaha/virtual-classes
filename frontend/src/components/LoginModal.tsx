import React, { useEffect, useState } from "react";
import logo from "../assets/logo.jpg";
import { FcGoogle } from "react-icons/fc";
import { IoClose } from "react-icons/io5";
import axios from "axios";
import { serverUrl } from "../App.jsx";
import { useNavigate } from "react-router-dom";
import { signInWithPopup } from "firebase/auth";
import { auth, provider } from "@/utils/firebase";
import { toast } from "react-toastify";
import { ClipLoader } from "react-spinners";
import { useAppDispatch } from "../redux/hooks";
import { closeLoginModal, setUserData } from "../redux/userSlice";
import { motion, AnimatePresence } from "framer-motion";
import OtpInput from "./OtpInput";
import type { ApiErrorResponse, ApiMessageResponse, User } from "../types";

type LoginMethod = "email" | "phone";

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const LoginModal: React.FC<LoginModalProps> = ({ isOpen, onClose }) => {
  const [method, setMethod] = useState<LoginMethod>("email");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [otpDigits, setOtpDigits] = useState<string[]>(["", "", "", ""]);
  const [timer, setTimer] = useState(0);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [infoMsg, setInfoMsg] = useState("");

  const navigate = useNavigate();
  const dispatch = useAppDispatch();

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (timer <= 0) return;
    const id = window.setInterval(() => {
      setTimer((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [timer]);

  const extractError = (err: unknown, fallback: string): string => {
    if (axios.isAxiosError<ApiErrorResponse>(err)) {
      return err.response?.data?.message || fallback;
    }
    return fallback;
  };

  const resetMethod = (nextMethod: LoginMethod) => {
    setMethod(nextMethod);
    setOtpSent(false);
    setOtpDigits(["", "", "", ""]);
    setTimer(0);
    setErrorMsg("");
    setInfoMsg("");
  };

  const handleSuccessClose = () => {
    setOtpSent(false);
    setOtpDigits(["", "", "", ""]);
    setTimer(0);
    setErrorMsg("");
    setInfoMsg("");
    dispatch(closeLoginModal());
    onClose();
  };

  // 1. Google Login (existing users only)
  const handleGoogleLogin = async () => {
    setErrorMsg("");
    setInfoMsg("");
    setGoogleLoading(true);
    try {
      const response = await signInWithPopup(auth, provider);
      const idToken = await response.user.getIdToken();

      const result = await axios.post<User>(
        `${serverUrl}/api/auth/google-login`,
        { idToken },
        { withCredentials: true }
      );

      dispatch(setUserData(result.data));
      toast.success("Login Successful");
      handleSuccessClose();
      navigate("/");
    } catch (error: unknown) {
      const msg = extractError(error, "Google Login failed");
      setErrorMsg(msg);
      toast.error(msg);
    } finally {
      setGoogleLoading(false);
    }
  };

  // 2A & 3A. Send OTP (Email or Phone)
  const handleSendOtp = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setErrorMsg("");
    setInfoMsg("");
    setLoading(true);
    try {
      const endpoint =
        method === "email"
          ? `${serverUrl}/api/auth/email/send-otp`
          : `${serverUrl}/api/auth/phone/send-otp`;
      const payload = method === "email" ? { email } : { phone };

      const res = await axios.post<ApiMessageResponse>(endpoint, payload, {
        withCredentials: true,
      });

      setOtpSent(true);
      setOtpDigits(["", "", "", ""]);
      setTimer(60);
      setInfoMsg(res.data.message);
      toast.success(res.data.message);
    } catch (error: unknown) {
      const msg = extractError(error, "OTP bhejne mein error aaya");
      setErrorMsg(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  // 2B & 3B. Verify OTP & Login
  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    const otp = otpDigits.join("");
    if (otp.length !== 4) {
      setErrorMsg("4-digit OTP poora daalein.");
      return;
    }

    setErrorMsg("");
    setInfoMsg("");
    setLoading(true);
    try {
      const endpoint =
        method === "email"
          ? `${serverUrl}/api/auth/email/verify-otp`
          : `${serverUrl}/api/auth/phone/verify-otp`;
      const payload = method === "email" ? { email, otp } : { phone, otp };

      const res = await axios.post<User>(endpoint, payload, {
        withCredentials: true,
      });

      dispatch(setUserData(res.data));
      toast.success("Welcome back!");
      handleSuccessClose();
      navigate("/");
    } catch (error: unknown) {
      const msg = extractError(error, "OTP verification failed");
      setErrorMsg(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-sm p-4"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            transition={{ duration: 0.2 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[420px] rounded-2xl bg-[#1f242d] text-white border border-white/10 shadow-2xl p-7 sm:p-8 relative"
          >
            {/* Close Button */}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close login modal"
              className="absolute top-5 right-5 text-gray-400 hover:text-white transition-colors cursor-pointer p-1 rounded-lg hover:bg-white/10"
            >
              <IoClose size={22} />
            </button>

            {/* Brand */}
            <div className="flex items-center gap-2.5 mb-5">
              <img
                src={logo}
                alt="Virtual Classes"
                className="w-7 h-7 rounded-md object-cover border border-white/20"
              />
              <span className="text-xl font-bold tracking-tight text-white">
                Virtual Classes
              </span>
            </div>

            <h2 className="text-2xl font-bold text-white">Welcome back</h2>
            <p className="text-sm text-gray-400 mt-1 mb-6">
              Log in to continue
            </p>

            {/* 1. Continue with Google */}
            <button
              type="button"
              onClick={handleGoogleLogin}
              disabled={loading || googleLoading}
              className="w-full py-3 px-4 rounded-xl bg-[#2a303c] hover:bg-[#323947] border border-white/15 flex items-center justify-center gap-3 text-sm font-medium text-white transition-all cursor-pointer disabled:opacity-60"
            >
              {googleLoading ? (
                <ClipLoader size={18} color="#ffffff" />
              ) : (
                <>
                  <FcGoogle size={20} />
                  <span>Continue with Google</span>
                </>
              )}
            </button>

            {/* Divider */}
            <div className="my-5 flex items-center gap-4">
              <div className="flex-1 h-px bg-white/10" />
              <span className="text-xs text-gray-400">or</span>
              <div className="flex-1 h-px bg-white/10" />
            </div>

            {/* 2 & 3. Email / Phone OTP Tabs */}
            <div className="grid grid-cols-2 gap-2 mb-4 bg-[#262c36] p-1 rounded-xl">
              <button
                type="button"
                onClick={() => resetMethod("email")}
                className={`py-2 rounded-lg text-sm font-medium transition cursor-pointer ${
                  method === "email"
                    ? "bg-[#383f4d] text-white"
                    : "text-gray-400 hover:text-white"
                }`}
              >
                Email OTP
              </button>
              <button
                type="button"
                onClick={() => resetMethod("phone")}
                className={`py-2 rounded-lg text-sm font-medium transition cursor-pointer ${
                  method === "phone"
                    ? "bg-[#383f4d] text-white"
                    : "text-gray-400 hover:text-white"
                }`}
              >
                Phone OTP
              </button>
            </div>

            {errorMsg && (
              <div className="mb-4 rounded-xl bg-red-500/15 border border-red-500/30 px-3 py-2 text-xs text-red-300">
                {errorMsg}
              </div>
            )}
            {infoMsg && (
              <div className="mb-4 rounded-xl bg-emerald-500/15 border border-emerald-500/30 px-3 py-2 text-xs text-emerald-300">
                {infoMsg}
              </div>
            )}

            {!otpSent ? (
              <form onSubmit={handleSendOtp} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="block text-sm font-medium text-gray-200">
                    {method === "email" ? "Email" : "Phone number"}
                  </label>
                  {method === "email" ? (
                    <input
                      type="email"
                      required
                      placeholder="you@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl bg-[#262c36] border border-white/15 text-sm text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
                    />
                  ) : (
                    <input
                      type="tel"
                      required
                      placeholder="+919876543210"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl bg-[#262c36] border border-white/15 text-sm text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
                    />
                  )}
                </div>

                <button
                  type="submit"
                  disabled={loading || googleLoading}
                  className="w-full py-3 rounded-xl bg-[#383f4d] hover:bg-[#464f60] text-white text-sm font-semibold transition-all cursor-pointer disabled:opacity-60 flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <ClipLoader size={18} color="#ffffff" />
                  ) : (
                    <span>
                      {method === "email"
                        ? "Continue with email →"
                        : "Continue with phone →"}
                    </span>
                  )}
                </button>
                <p className="text-center text-xs text-gray-400">
                  We&apos;ll send you a 4-digit one-time code (valid 5 min).
                </p>
              </form>
            ) : (
              <form onSubmit={handleVerifyOtp} className="space-y-5">
                <p className="text-xs text-gray-400 text-center">
                  Enter the 4-digit OTP sent to{" "}
                  <span className="text-white font-medium">
                    {method === "email" ? email : phone}
                  </span>
                </p>

                <OtpInput
                  value={otpDigits}
                  onChange={setOtpDigits}
                  disabled={loading}
                />

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold transition-all cursor-pointer disabled:opacity-60 flex items-center justify-center"
                >
                  {loading ? (
                    <ClipLoader size={18} color="#ffffff" />
                  ) : (
                    "Verify & Login"
                  )}
                </button>

                <div className="flex items-center justify-between text-xs text-gray-400">
                  <button
                    type="button"
                    onClick={() => {
                      setOtpSent(false);
                      setOtpDigits(["", "", "", ""]);
                      setErrorMsg("");
                      setInfoMsg("");
                    }}
                    className="hover:text-white underline cursor-pointer"
                  >
                    Change {method}
                  </button>

                  <button
                    type="button"
                    disabled={timer > 0 || loading}
                    onClick={() => handleSendOtp()}
                    className="hover:text-white disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                  >
                    {timer > 0 ? `Resend OTP in ${timer}s` : "Resend OTP"}
                  </button>
                </div>
              </form>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default LoginModal;
