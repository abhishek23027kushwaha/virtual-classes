import React, { useEffect, useState } from "react";
import logo from "../assets/logo.jpg";
import { FcGoogle } from "react-icons/fc";
import { IoClose } from "react-icons/io5";
import { MdOutlineRemoveRedEye, MdRemoveRedEye } from "react-icons/md";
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
import type { ApiErrorResponse, User, UserRole } from "../types";

interface GoogleUserData {
  name: string | null;
  email: string | null;
  photoUrl: string | null;
}

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const LoginModal: React.FC<LoginModalProps> = ({ isOpen, onClose }) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [showRoleStep, setShowRoleStep] = useState(false);
  const [googleUserData, setGoogleUserData] = useState<GoogleUserData | null>(
    null
  );
  const [role, setRole] = useState<UserRole>("student");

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

  const handleSuccessClose = () => {
    setShowRoleStep(false);
    setGoogleUserData(null);
    dispatch(closeLoginModal());
    onClose();
  };

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error("Please fill all fields");
      return;
    }

    setLoading(true);
    try {
      const result = await axios.post<User>(
        serverUrl + "/api/auth/login",
        { email, password },
        { withCredentials: true }
      );
      dispatch(setUserData(result.data));
      toast.success("Welcome back!");
      handleSuccessClose();
      navigate("/");
    } catch (error: unknown) {
      const message = axios.isAxiosError<ApiErrorResponse>(error)
        ? error.response?.data?.message
        : undefined;
      toast.error(message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  const firebaseGoogleAuth = async () => {
    setGoogleLoading(true);
    try {
      const response = await signInWithPopup(auth, provider);
      const { displayName, email: googleEmail, photoURL } = response.user;

      try {
        const result = await axios.post<User>(
          serverUrl + "/api/auth/googlesignup",
          {
            name: displayName,
            email: googleEmail,
            photoUrl: photoURL,
          },
          { withCredentials: true }
        );

        dispatch(setUserData(result.data));
        toast.success("Login Successful");
        handleSuccessClose();
        navigate("/");
      } catch (error: unknown) {
        if (
          axios.isAxiosError<ApiErrorResponse>(error) &&
          error.response?.status === 400 &&
          error.response.data?.message?.includes("Role is required")
        ) {
          setGoogleUserData({
            name: displayName,
            email: googleEmail,
            photoUrl: photoURL,
          });
          setShowRoleStep(true);
        } else {
          const message = axios.isAxiosError<ApiErrorResponse>(error)
            ? error.response?.data?.message
            : undefined;
          toast.error(message || "Google Login failed");
        }
      }
    } catch (error: unknown) {
      console.error(error);
      toast.error("Google Authentication cancelled");
    } finally {
      setGoogleLoading(false);
    }
  };

  const handleGoogleSignUpWithRole = async () => {
    if (!googleUserData) return;
    setGoogleLoading(true);
    try {
      const result = await axios.post<User>(
        serverUrl + "/api/auth/googlesignup",
        {
          ...googleUserData,
          role,
        },
        { withCredentials: true }
      );

      dispatch(setUserData(result.data));
      toast.success(`Account created as ${role}!`);
      handleSuccessClose();
      navigate("/");
    } catch (error: unknown) {
      const message = axios.isAxiosError<ApiErrorResponse>(error)
        ? error.response?.data?.message
        : undefined;
      toast.error(message || "Registration failed");
    } finally {
      setGoogleLoading(false);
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

            {!showRoleStep ? (
              <>
                <h2 className="text-2xl font-bold text-white">Welcome back</h2>
                <p className="text-sm text-gray-400 mt-1 mb-6">
                  Log in to continue
                </p>

                {/* Continue with Google */}
                <button
                  type="button"
                  onClick={firebaseGoogleAuth}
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
                <div className="my-6 flex items-center gap-4">
                  <div className="flex-1 h-px bg-white/10" />
                  <span className="text-xs text-gray-400">or</span>
                  <div className="flex-1 h-px bg-white/10" />
                </div>

                {/* Email & Password Form */}
                <form onSubmit={handleLogin} className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="block text-sm font-medium text-gray-200">
                      Email
                    </label>
                    <input
                      type="email"
                      placeholder="you@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl bg-[#262c36] border border-white/15 text-sm text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <label className="block text-sm font-medium text-gray-200">
                        Password
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          dispatch(closeLoginModal());
                          navigate("/forgotpassword");
                        }}
                        className="text-xs text-indigo-400 hover:text-indigo-300 cursor-pointer"
                      >
                        Forgot password?
                      </button>
                    </div>
                    <div className="relative">
                      <input
                        type={showPassword ? "text" : "password"}
                        placeholder="••••••••"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full px-4 py-3 rounded-xl bg-[#262c36] border border-white/15 text-sm text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all pr-11"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white cursor-pointer"
                      >
                        {showPassword ? (
                          <MdRemoveRedEye size={19} />
                        ) : (
                          <MdOutlineRemoveRedEye size={19} />
                        )}
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={loading || googleLoading}
                    className="w-full py-3 rounded-xl bg-[#383f4d] hover:bg-[#464f60] text-white text-sm font-semibold transition-all cursor-pointer disabled:opacity-60 flex items-center justify-center gap-2 mt-2"
                  >
                    {loading ? (
                      <ClipLoader size={18} color="#ffffff" />
                    ) : (
                      <span>Continue with email →</span>
                    )}
                  </button>
                </form>

                <p className="text-center mt-6 text-xs text-gray-400">
                  Don&apos;t have an account?{" "}
                  <button
                    type="button"
                    onClick={() => {
                      dispatch(closeLoginModal());
                      navigate("/signup");
                    }}
                    className="text-gray-200 underline underline-offset-4 hover:text-white cursor-pointer"
                  >
                    Create one
                  </button>
                </p>
              </>
            ) : (
              <div>
                <h3 className="text-xl font-bold text-white">
                  Choose Your Role
                </h3>
                <p className="text-sm text-gray-400 mt-1 mb-6">
                  To complete your registration, please select how you&apos;ll
                  use the platform.
                </p>

                <div className="space-y-3">
                  <button
                    type="button"
                    onClick={() => setRole("student")}
                    className={`w-full p-4 rounded-xl border transition-all flex items-center justify-between cursor-pointer ${
                      role === "student"
                        ? "border-indigo-500 bg-indigo-500/15"
                        : "border-white/10 bg-[#262c36] hover:border-white/25"
                    }`}
                  >
                    <div className="text-left">
                      <p className="font-semibold text-white text-sm">
                        Student
                      </p>
                      <p className="text-xs text-gray-400">
                        I want to learn skills
                      </p>
                    </div>
                    <div
                      className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                        role === "student"
                          ? "border-indigo-400 bg-indigo-500"
                          : "border-gray-500"
                      }`}
                    >
                      {role === "student" && (
                        <div className="w-2 h-2 bg-white rounded-full" />
                      )}
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setRole("educator")}
                    className={`w-full p-4 rounded-xl border transition-all flex items-center justify-between cursor-pointer ${
                      role === "educator"
                        ? "border-indigo-500 bg-indigo-500/15"
                        : "border-white/10 bg-[#262c36] hover:border-white/25"
                    }`}
                  >
                    <div className="text-left">
                      <p className="font-semibold text-white text-sm">
                        Educator
                      </p>
                      <p className="text-xs text-gray-400">
                        I want to teach courses
                      </p>
                    </div>
                    <div
                      className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                        role === "educator"
                          ? "border-indigo-400 bg-indigo-500"
                          : "border-gray-500"
                      }`}
                    >
                      {role === "educator" && (
                        <div className="w-2 h-2 bg-white rounded-full" />
                      )}
                    </div>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleGoogleSignUpWithRole}
                  disabled={googleLoading}
                  className="w-full mt-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold transition-all cursor-pointer flex items-center justify-center"
                >
                  {googleLoading ? (
                    <ClipLoader size={18} color="#ffffff" />
                  ) : (
                    "Complete Registration"
                  )}
                </button>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default LoginModal;
