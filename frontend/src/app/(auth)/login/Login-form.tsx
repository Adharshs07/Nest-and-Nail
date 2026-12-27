"use client";

import React, { useEffect, useState } from "react";
import {
  Mail,
  Lock,
  ArrowRight,
  CheckCircle2,
  X,
  ChevronLeft,
  ShieldCheck,
  AlertCircle,
} from "lucide-react";
import { login } from "../../actions/authentication/login-actions";
import { useActionState } from "react";
import { CredentialResponse } from "@react-oauth/google";
import { handleGoogleSignIn } from "@/app/actions/authentication/google-actions";
import { redirect, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { useUserStore } from "@/store/userStore";
import {
  forgotPasswordAction,
  verifyResetOtpAction,
  resetPasswordAction,
} from "@/app/actions/authentication/otp-actions";
import toast from "react-hot-toast";
import { AuthInput } from "@/app/components/auth/AuthInput";
import { AuthButton } from "@/app/components/auth/AuthButton";
import { GoogleAuthSlot } from "@/app/components/auth/GoogleAuthSlot";
import { BrandLogo } from "@/app/components/shared/BrandLogo";

// --- Types ---
type State = {
  error?: string | null;
  fields?: {
    email?: string;
  };
  errorId?: number;
  success?: boolean;
  userRole?: string | null;
};

const initialState: State = {
  error: null,
  fields: {},
  errorId: undefined,
  success: false,
  userRole: null,
};

type Step = "EMAIL" | "OTP" | "NEW_PASSWORD" | "SUCCESS";

// --- Multi-Step Forgot Password Dialog ---
const ForgotPasswordDialog = ({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) => {
  const [step, setStep] = useState<Step>("EMAIL");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Form Data State
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // Countdown for OTP resend
  const [resendCooldown, setResendCooldown] = useState<number>(0);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const t = setTimeout(() => setResendCooldown((prev) => prev - 1), 1000);
    return () => clearTimeout(t);
  }, [resendCooldown]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") handleClose();
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKey);
    };
  });

  // --- Handlers ---
  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) {
      setError("Please enter your email address.");
      return;
    }
    setIsLoading(true);
    setError(null);

    const result = await forgotPasswordAction(email);
    setIsLoading(false);

    if (result?.error || result?.success === false) {
      const errMsg =
        result?.error ||
        "This email is not registered. Please check and try again.";
      setError(errMsg);
      toast.error(errMsg);
      return;
    }

    setStep("OTP");
    setResendCooldown(60);
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!otp.trim()) {
      setError("Please enter the verification code.");
      return;
    }
    setIsLoading(true);
    setError(null);

    const result = await verifyResetOtpAction(email, otp);
    setIsLoading(false);

    if (result?.error) {
      toast.error(result.error);
      setError(result.error);
      return;
    }

    setStep("NEW_PASSWORD");
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setIsLoading(true);
    const result = await resetPasswordAction(
      email,
      newPassword,
      confirmPassword
    );
    setIsLoading(false);

    if (result?.error) {
      setError(result.error);
      return;
    }

    setStep("SUCCESS");
  };

  const handleResend = async () => {
    if (resendCooldown > 0) return;
    setIsLoading(true);
    setError(null);
    const result = await forgotPasswordAction(email);
    setIsLoading(false);
    if (result?.error) {
      setError(result.error);
      return;
    }
    toast.success("Verification code resent");
    setResendCooldown(60);
  };

  const handleClose = () => {
    setStep("EMAIL");
    setEmail("");
    setOtp("");
    setNewPassword("");
    setConfirmPassword("");
    setError(null);
    setResendCooldown(0);
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0F291E]/45 backdrop-blur-[3px]"
          onClick={handleClose}
          role="dialog"
          aria-modal="true"
          aria-label="Reset password"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 8 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
            className="relative w-full max-w-[440px] bg-[#F8F7F4] border border-[#E3E7E2] rounded-2xl shadow-[0_24px_60px_-20px_rgba(15,41,30,0.35)] p-7 sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close Button */}
            <button
              type="button"
              onClick={handleClose}
              aria-label="Close dialog"
              className="absolute right-4 top-4 p-2 rounded-lg text-[#66736B] hover:text-[#0F291E] hover:bg-[#E8EFE9]/70 transition-colors"
            >
              <X className="h-4 w-4" strokeWidth={1.75} />
            </button>

            {/* Back Button (OTP & New Password) */}
            {step !== "EMAIL" && step !== "SUCCESS" && (
              <button
                type="button"
                onClick={() => {
                  setError(null);
                  setStep(step === "NEW_PASSWORD" ? "OTP" : "EMAIL");
                }}
                className="inline-flex items-center gap-1 text-[13px] font-medium text-[#66736B] hover:text-[#0F291E] transition-colors mb-4"
              >
                <ChevronLeft className="h-4 w-4" strokeWidth={1.75} />
                Back
              </button>
            )}

            {/* Shared Brand Mark */}
            <div className="mb-5">
              <BrandLogo variant="dark" size="sm" framed />
            </div>

            {/* --- STEP 1: ENTER EMAIL --- */}
            {step === "EMAIL" && (
              <div className="space-y-6">
                <div className="space-y-1.5">
                  <h3 className="font-heading text-[24px] font-semibold tracking-[-0.02em] text-[#0F291E]">
                    Reset your password
                  </h3>
                  <p className="text-[14px] text-[#66736B] leading-relaxed">
                    Enter your registered email address and we&apos;ll send you a
                    6-digit verification code.
                  </p>
                </div>

                <form onSubmit={handleSendOtp} className="space-y-4">
                  <AuthInput
                    id="forgot-email"
                    label="Email address"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (error) setError(null);
                    }}
                    placeholder="you@example.com"
                    icon={<Mail className="h-[18px] w-[18px]" strokeWidth={1.75} />}
                    error={error}
                    disabled={isLoading}
                  />

                  <AuthButton
                    type="submit"
                    isLoading={isLoading}
                    loadingText="Sending code..."
                    disabled={!email.trim()}
                  >
                    Send verification code
                  </AuthButton>
                </form>
              </div>
            )}

            {/* --- STEP 2: ENTER OTP --- */}
            {step === "OTP" && (
              <div className="space-y-6">
                <div className="space-y-1.5">
                  <h3 className="font-heading text-[24px] font-semibold tracking-[-0.02em] text-[#0F291E]">
                    Check your inbox
                  </h3>
                  <p className="text-[14px] text-[#66736B] leading-relaxed">
                    Enter the verification code sent to{" "}
                    <span className="font-medium text-[#18221D]">{email}</span>.
                  </p>
                </div>

                <form onSubmit={handleVerifyOtp} className="space-y-4">
                  <AuthInput
                    id="forgot-otp"
                    label="Verification code"
                    type="text"
                    inputMode="numeric"
                    value={otp}
                    onChange={(e) => {
                      setOtp(e.target.value);
                      if (error) setError(null);
                    }}
                    placeholder="Enter 6-digit code"
                    icon={
                      <ShieldCheck
                        className="h-[18px] w-[18px]"
                        strokeWidth={1.75}
                      />
                    }
                    className="tracking-[0.2em] font-mono"
                    error={error}
                    disabled={isLoading}
                  />

                  <AuthButton
                    type="submit"
                    isLoading={isLoading}
                    loadingText="Verifying..."
                  >
                    Verify code
                  </AuthButton>

                  <div className="text-center pt-1">
                    <button
                      type="button"
                      onClick={handleResend}
                      disabled={isLoading || resendCooldown > 0}
                      className="text-[13px] font-medium text-[#0F291E] hover:text-[#2D6A4F] disabled:text-[#66736B] disabled:cursor-not-allowed transition-colors"
                    >
                      {resendCooldown > 0
                        ? `Resend code in ${resendCooldown}s`
                        : "Didn't receive it? Resend code"}
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* --- STEP 3: NEW PASSWORD --- */}
            {step === "NEW_PASSWORD" && (
              <div className="space-y-6">
                <div className="space-y-1.5">
                  <h3 className="font-heading text-[24px] font-semibold tracking-[-0.02em] text-[#0F291E]">
                    Set a new password
                  </h3>
                  <p className="text-[14px] text-[#66736B] leading-relaxed">
                    Choose a strong, unique password to protect your account.
                  </p>
                </div>

                <form onSubmit={handleResetPassword} className="space-y-4">
                  <AuthInput
                    id="reset-new-password"
                    label="New password"
                    type="password"
                    autoComplete="new-password"
                    value={newPassword}
                    onChange={(e) => {
                      setNewPassword(e.target.value);
                      if (error) setError(null);
                    }}
                    placeholder="Enter new password"
                    icon={<Lock className="h-[18px] w-[18px]" strokeWidth={1.75} />}
                    disabled={isLoading}
                  />

                  <AuthInput
                    id="reset-confirm-password"
                    label="Confirm new password"
                    type="password"
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => {
                      setConfirmPassword(e.target.value);
                      if (error) setError(null);
                    }}
                    placeholder="Confirm new password"
                    icon={<Lock className="h-[18px] w-[18px]" strokeWidth={1.75} />}
                    error={error}
                    disabled={isLoading}
                  />

                  <AuthButton
                    type="submit"
                    isLoading={isLoading}
                    loadingText="Updating password..."
                  >
                    <span>Reset password</span>
                    <ArrowRight className="h-4 w-4" strokeWidth={2} />
                  </AuthButton>
                </form>
              </div>
            )}

            {/* --- STEP 4: SUCCESS --- */}
            {step === "SUCCESS" && (
              <div className="text-center space-y-5 py-3">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#E8EFE9] border border-[#2D6A4F]/20 text-[#1B4332]">
                  <CheckCircle2 className="h-7 w-7" strokeWidth={1.75} />
                </div>
                <div className="space-y-1.5">
                  <h3 className="font-heading text-[24px] font-semibold tracking-[-0.02em] text-[#0F291E]">
                    Password updated
                  </h3>
                  <p className="text-[14px] text-[#66736B] leading-relaxed max-w-[30ch] mx-auto">
                    Your password has been reset. You can now sign in with your
                    new credentials.
                  </p>
                </div>
                <AuthButton type="button" onClick={handleClose}>
                  Back to sign in
                </AuthButton>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

// --- Main Login Form Component ---
export const LoginForm = () => {
  const router = useRouter();
  const [state, formAction, pending] = useActionState(login, initialState);
  const [isForgotOpen, setIsForgotOpen] = useState(false);
  const [passwordValue, setPasswordValue] = useState("");
  const setUser = useUserStore((state) => state.setUser);

  useEffect(() => {
    setUser(null);
  }, [setUser]);

  async function onGoogleSuccess(credentialResponse: CredentialResponse) {
    const token = credentialResponse.credential;
    if (!token) return;
    const result = await handleGoogleSignIn(token, "client");

    if (result?.success) {
      const redirectPath = result.user?.user_role || "client";
      toast.success(result?.message);
      redirect(redirectPath);
    } else {
      toast.error(result?.message || "Google sign-in failed");
      console.log("Google login error ", result?.message);
    }
  }

  useEffect(() => {
    if (state?.error) {
      toast.error(state.error);
    }
  }, [state?.errorId, state?.error]);

  useEffect(() => {
    if (state?.success) {
      toast.success("Signed in successfully");

      setTimeout(() => {
        const role = state.userRole ?? "client";
        if (role === "worker") router.replace("/worker");
        else if (role === "admin") router.replace("/admin");
        else router.replace("/client");
      }, 450);
    }
  }, [state?.success, state?.userRole, router]);

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.28, ease: "easeOut" }}
        className="w-full space-y-6"
      >
        <form action={formAction} className="space-y-4">
          {state?.error && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-[11px] border border-[#B42318]/20 bg-[#FEF3F2] px-3.5 py-3 text-[13.5px] text-[#B42318]"
            >
              <AlertCircle
                className="h-4 w-4 shrink-0 mt-0.5"
                strokeWidth={2}
                aria-hidden="true"
              />
              <span>{state.error}</span>
            </div>
          )}

          <AuthInput
            id="email"
            name="email"
            type="email"
            label="Email address"
            autoComplete="email"
            disabled={pending}
            defaultValue={state.fields?.email ?? ""}
            placeholder="you@example.com"
            icon={<Mail className="h-[18px] w-[18px]" strokeWidth={1.75} />}
          />

          <AuthInput
            id="password"
            name="password"
            type="password"
            label="Password"
            autoComplete="current-password"
            value={passwordValue}
            onChange={(e) => setPasswordValue(e.target.value)}
            disabled={pending}
            placeholder="Enter your password"
            icon={<Lock className="h-[18px] w-[18px]" strokeWidth={1.75} />}
            rightSlot={
              <button
                type="button"
                onClick={() => setIsForgotOpen(true)}
                className="text-[13px] font-medium text-[#2D6A4F] hover:text-[#0F291E] hover:underline underline-offset-4 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2D6A4F]/30 rounded"
              >
                Forgot password?
              </button>
            }
          />

          <div className="pt-2">
            <AuthButton
              type="submit"
              isLoading={pending}
              loadingText="Signing in..."
            >
              Sign in
            </AuthButton>
          </div>
        </form>

        {/* Elegant Divider */}
        <div className="relative flex items-center gap-4">
          <div className="h-px flex-1 bg-[#E3E7E2]" />
          <span className="text-[13px] text-[#66736B] font-normal">or</span>
          <div className="h-px flex-1 bg-[#E3E7E2]" />
        </div>

        {/* Official Google Authentication */}
        <GoogleAuthSlot
          onSuccess={onGoogleSuccess}
          onError={() => toast.error("Google sign-in was cancelled")}
          text="continue_with"
        />
      </motion.div>

      <ForgotPasswordDialog
        isOpen={isForgotOpen}
        onClose={() => setIsForgotOpen(false)}
      />
    </>
  );
};

export default LoginForm;
