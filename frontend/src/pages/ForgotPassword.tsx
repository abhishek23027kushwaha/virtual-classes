import axios from "axios";
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ClipLoader } from "react-spinners";
import { serverUrl } from "../App";
import { toast } from "react-toastify";
import type { ApiErrorResponse, ApiMessageResponse } from "../types";

function ForgotPassword() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [newpassword, setNewPassword] = useState("");
  const [conPassword, setConpassword] = useState("");

  const handleStep1 = async () => {
    setLoading(true);
    try {
      const result = await axios.post<ApiMessageResponse>(
        `${serverUrl}/api/auth/sendotp`,
        { email },
        { withCredentials: true }
      );
      console.log(result);
      setStep(2);
      toast.success(result.data.message);
      setLoading(false);
    } catch (error: unknown) {
      console.log(error);
      if (axios.isAxiosError<ApiErrorResponse>(error)) {
        toast.error(error.response?.data?.message);
      }
      setLoading(false);
    }
  };

  const handleStep2 = async () => {
    setLoading(true);
    try {
      const result = await axios.post<ApiMessageResponse>(
        `${serverUrl}/api/auth/verifyotp`,
        { email, otp },
        { withCredentials: true }
      );
      console.log(result);

      toast.success(result.data.message);
      setLoading(false);
      setStep(3);
    } catch (error: unknown) {
      console.log(error);
      if (axios.isAxiosError<ApiErrorResponse>(error)) {
        toast.error(error.response?.data?.message);
      }
      setLoading(false);
    }
  };

  const handleStep3 = async () => {
    setLoading(true);
    try {
      if (newpassword !== conPassword) {
        return toast.error("password does not match");
      }
      const result = await axios.post<ApiMessageResponse>(
        `${serverUrl}/api/auth/resetpassword`,
        { email, password: newpassword },
        { withCredentials: true }
      );
      console.log(result);
      toast.success(result.data.message);
      setLoading(false);
      navigate("/login");
    } catch (error: unknown) {
      console.log(error);
      if (axios.isAxiosError<ApiErrorResponse>(error)) {
        toast.error(error.response?.data?.message);
      }
      setLoading(false);
    }
  };

  return (
    <div className="vc-page min-h-screen flex items-center justify-center px-4">
      {step == 1 && (
        <div className="vc-card rounded-2xl p-8 max-w-md w-full">
          <h2 className="text-2xl font-bold mb-6 text-center text-white">
            Forgot Your Password?
          </h2>

          <form className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-300">
                Enter your email address
              </label>
              <input
                type="email"
                className="vc-input mt-1 w-full px-4 py-2.5 rounded-xl text-sm"
                placeholder="you@example.com"
                onChange={(e) => setEmail(e.target.value)}
                value={email}
                required
              />
            </div>

            <button
              type="submit"
              className="w-full bg-[#88a4ff] hover:bg-[#9db6ff] text-slate-950 font-semibold py-2.5 px-4 rounded-xl cursor-pointer transition"
              disabled={loading}
              onClick={handleStep1}
            >
              {loading ? <ClipLoader size={22} color="#0b1220" /> : "Send OTP"}
            </button>
          </form>

          <div
            className="text-sm text-center mt-4 text-slate-400 hover:text-[#88a4ff] cursor-pointer"
            onClick={() => navigate("/login")}
          >
            Back to Login
          </div>
        </div>
      )}

      {step == 2 && (
        <div className="vc-card rounded-2xl p-8 max-w-md w-full">
          <h2 className="text-2xl font-bold text-center text-white mb-2">
            Enter OTP
          </h2>

          <form className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-300">
                Please enter the 4-digit code sent to your email.
              </label>
              <input
                type="text"
                className="vc-input mt-1 w-full px-4 py-2.5 rounded-xl text-sm"
                placeholder="Enter Here"
                onChange={(e) => setOtp(e.target.value)}
                value={otp}
                required
              />
            </div>

            <button
              type="submit"
              className="w-full bg-[#88a4ff] hover:bg-[#9db6ff] text-slate-950 font-semibold py-2.5 px-4 rounded-xl cursor-pointer transition"
              disabled={loading}
              onClick={handleStep2}
            >
              {loading ? (
                <ClipLoader size={22} color="#0b1220" />
              ) : (
                "Verify OTP"
              )}
            </button>
          </form>

          <div
            className="text-sm text-center mt-4 text-slate-400 hover:text-[#88a4ff] cursor-pointer"
            onClick={() => navigate("/login")}
          >
            Back to Login
          </div>
        </div>
      )}
      {step == 3 && (
        <div className="vc-card rounded-2xl p-8 max-w-md w-full">
          <h2 className="text-2xl font-bold text-center text-white mb-2">
            Reset Your Password
          </h2>
          <p className="text-sm text-slate-400 text-center mb-6">
            Enter a new password below to regain access to your account.
          </p>

          <form className="space-y-5" onSubmit={(e) => e.preventDefault()}>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1">
                New Password
              </label>
              <input
                type="password"
                placeholder="Enter new password"
                className="vc-input w-full px-4 py-2.5 rounded-xl text-sm"
                onChange={(e) => setNewPassword(e.target.value)}
                value={newpassword}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1">
                Confirm Password
              </label>
              <input
                type="password"
                placeholder="Re-enter new password"
                className="vc-input w-full px-4 py-2.5 rounded-xl text-sm"
                onChange={(e) => setConpassword(e.target.value)}
                value={conPassword}
              />
            </div>

            <button
              type="submit"
              className="w-full bg-[#88a4ff] hover:bg-[#9db6ff] text-slate-950 py-2.5 rounded-xl font-semibold cursor-pointer transition"
              onClick={handleStep3}
            >
              {loading ? (
                <ClipLoader size={22} color="#0b1220" />
              ) : (
                "Reset Password"
              )}
            </button>
          </form>

          <div
            className="text-center text-sm mt-4 text-slate-400 hover:text-[#88a4ff] cursor-pointer"
            onClick={() => navigate("/login")}
          >
            Back to Login
          </div>
        </div>
      )}
    </div>
  );
}

export default ForgotPassword;
