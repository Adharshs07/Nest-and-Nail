"use client";

import * as React from "react";
import { useActionState, useState, useEffect, useRef } from "react";
import Link from "next/link";
import { User, Mail, Lock, Loader2, X, AlertCircle } from "lucide-react";
import {
  signup,
  completeSignup,
  resendOtp,
} from "../../actions/authentication/signup-actions";
import OtpVerificationForm from "../otp/page";
import { redirect, useRouter } from "next/navigation";
import { CredentialResponse } from "@react-oauth/google";
import { handleGoogleSignIn } from "@/app/actions/authentication/google-actions";
import { toast } from "react-hot-toast";
import { motion, AnimatePresence } from "framer-motion";
import { AuthHeader } from "@/app/components/auth/AuthHeader";
import { AuthInput } from "@/app/components/auth/AuthInput";
import { AuthButton } from "@/app/components/auth/AuthButton";
import { RoleSelector, AuthRole } from "@/app/components/auth/RoleSelector";
import { GoogleAuthSlot } from "@/app/components/auth/GoogleAuthSlot";

type State = Awaited<ReturnType<typeof signup>>;

const initialState: State = { error: null, fields: {} };

const SignUpComponent = ({ role = "client" }: { role?: AuthRole }) => {
  const router = useRouter();
  const [state, formAction, pending] = useActionState(signup, initialState);
  const [selectedRole, setSelectedRole] = useState<AuthRole>(role);

  const [showOtpModal, setShowOtpModal] = useState(false);
  const [signupData, setSignupData] = useState<{
    name: string;
    email: string;
    password: string;
    role: AuthRole;
  } | null>(null);
  const [otpError, setOtpError] = useState<string | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);

  const passwordCaptureRef = useRef<string>("");
  const formRef = useRef<HTMLFormElement>(null);

  const [passwordValue, setPasswordValue] = useState("");
  const [confirmPasswordValue, setConfirmPasswordValue] = useState("");

  const handleFormSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    const formData = new FormData(event.currentTarget);
    const password = formData.get("password") as string;
    passwordCaptureRef.current = password;
  };

  useEffect(() => {
    if (state.errorId && state.error) {
      toast.error(state.error);
    }
  }, [state.errorId, state.error]);

  useEffect(() => {
    if (state.otpSent) {
      toast.success("OTP sent to your email!");
    }
  }, [state.otpSent]);

  useEffect(() => {
    if (state.otpSent && state.fields) {
      const capturedData = {
        name: state.fields.name || "",
        email: state.fields.email || "",
        password: passwordCaptureRef.current,
        role: (state.fields.role as AuthRole) || selectedRole,
      };

      setSignupData(capturedData);
      setShowOtpModal(true);
    }
  }, [state.otpSent, state.fields, selectedRole]);

  const handleVerifyOtp = async (otp: string) => {
    if (!signupData) return;

    setIsVerifying(true);
    setOtpError(null);

    try {
      const result = await completeSignup({
        name: signupData.name,
        email: signupData.email,
        password: signupData.password,
        role: signupData.role,
        otp,
      });

      if (result.success) {
        toast.success("Account created successfully!");
        if (signupData.role === "worker") {
          if (result.isVerified === "VERIFIED") {
            router.replace("/worker");
          } else {
            router.replace("/worker/documents");
          }
        } else {
          router.replace("/client");
        }
      } else {
        setOtpError(result.error || "Verification failed");
        toast.error(result.error || "Verification failed");
      }
    } catch (err) {
      console.error("[SignUpComponent] Verification error:", err);
      setOtpError("An unexpected error occurred");
      toast.error("An unexpected error occurred");
    } finally {
      setIsVerifying(false);
    }
  };

  async function onGoogleSuccess(credentialResponse: CredentialResponse) {
    const token = credentialResponse.credential;
    if (!token) return;

    const result = await handleGoogleSignIn(token, selectedRole);

    if (result?.success) {
      const redirectPath = result.user?.user_role || "client";
      toast.success(result?.message);
      redirect(redirectPath);
    } else {
      toast.error(result?.message || "Google sign-in error");
      console.log("Google login error");
    }
  }

  const handleResendOtp = async () => {
    if (!signupData?.email) return;

    setOtpError(null);

    try {
      const result = await resendOtp(signupData.email, signupData.role);
      if (!result.success) {
        setOtpError(result.error || "Failed to resend OTP");
      } else {
        toast.success("Verification code resent");
      }
    } catch (err) {
      setOtpError("Failed to resend OTP");
      console.log(err);
    }
  };

  const handleCloseModal = () => {
    setShowOtpModal(false);
    setSignupData(null);
    setOtpError(null);
    passwordCaptureRef.current = "";
  };

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.28, ease: "easeOut" }}
        className="w-full space-y-6"
      >
        <AuthHeader
          title="Create your account"
          subtitle="Get started with Nest & Nail."
        />

        <form
          ref={formRef}
          action={formAction}
          onSubmit={handleFormSubmit}
          data-signup-form
          className="space-y-4"
        >
          <input type="hidden" name="role" value={selectedRole} />


          {state.error && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-[11px] border border-[#B42318]/20 bg-[#FEF3F2] px-3.5 py-2.5 text-[13.5px] text-[#B42318]"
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
            id={`fullName-signup-${selectedRole}`}
            name="name"
            type="text"
            label="Full name"
            autoComplete="name"
            required
            disabled={pending}
            defaultValue={state.fields?.name ?? ""}
            placeholder="Jordan Ellis"
            icon={<User className="h-[18px] w-[18px]" strokeWidth={1.75} />}
          />

          <AuthInput
            id={`email-signup-${selectedRole}`}
            name="email"
            type="email"
            label="Email address"
            autoComplete="email"
            required
            disabled={pending}
            defaultValue={state.fields?.email ?? ""}
            placeholder="you@example.com"
            icon={<Mail className="h-[18px] w-[18px]" strokeWidth={1.75} />}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <AuthInput
              id={`password-signup-${selectedRole}`}
              name="password"
              type="password"
              label="Password"
              autoComplete="new-password"
              required
              value={passwordValue}
              onChange={(e) => setPasswordValue(e.target.value)}
              disabled={pending}
              placeholder="Create password"
              icon={<Lock className="h-[18px] w-[18px]" strokeWidth={1.75} />}
            />

            <AuthInput
              id={`confirm-password-signup-${selectedRole}`}
              name="confirmPassword"
              type="password"
              label="Confirm password"
              autoComplete="new-password"
              required
              value={confirmPasswordValue}
              onChange={(e) => setConfirmPasswordValue(e.target.value)}
              disabled={pending}
              placeholder="Repeat password"
              icon={<Lock className="h-[18px] w-[18px]" strokeWidth={1.75} />}
            />
          </div>

          <div className="pt-1">
            <AuthButton
              type="submit"
              isLoading={pending}
              loadingText="Sending verification code..."
            >
              Create account
            </AuthButton>
          </div>
        </form>

        {/* Elegant Divider */}
        <div className="relative flex items-center gap-4">
          <div className="h-px flex-1 bg-[#E3E7E2]" />
          <span className="text-[13px] text-[#66736B] font-normal">or</span>
          <div className="h-px flex-1 bg-[#E3E7E2]" />
        </div>

        <GoogleAuthSlot
          onSuccess={onGoogleSuccess}
          onError={() => toast.error("Google sign-in was cancelled")}
          text="continue_with"
        />

        <p className="text-center text-[14px] text-[#66736B]">
          Already have an account?{" "}
          <Link
            href="/login"
            className="font-semibold text-[#0F291E] hover:text-[#2D6A4F] underline underline-offset-4 decoration-[#B89B72]/70 hover:decoration-[#2D6A4F] transition-colors"
          >
            Sign in
          </Link>
        </p>
      </motion.div>

      {/* OTP Verification Modal */}
      <AnimatePresence>
        {showOtpModal && signupData && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 bg-[#0F291E]/45 backdrop-blur-[3px] flex items-center justify-center z-50 p-4"
            role="dialog"
            aria-modal="true"
            aria-label="Email verification"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.97, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: 8 }}
              transition={{ duration: 0.22, ease: "easeOut" }}
              className="relative w-full max-w-[440px]"
            >
              <div className="bg-[#F8F7F4] border border-[#E3E7E2] rounded-2xl shadow-[0_24px_60px_-20px_rgba(15,41,30,0.35)] overflow-hidden relative p-5 sm:p-6">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="absolute top-4 right-4 p-2 rounded-lg text-[#66736B] hover:text-[#0F291E] hover:bg-[#E8EFE9]/70 transition-colors z-10"
                  aria-label="Close modal"
                >
                  <X className="h-4 w-4" strokeWidth={1.75} />
                </button>

                <OtpVerificationForm
                  email={signupData.email}
                  onVerify={handleVerifyOtp}
                  onResend={handleResendOtp}
                />

                {otpError && (
                  <div
                    role="alert"
                    className="mt-2 flex items-center justify-center gap-2 rounded-[10px] border border-[#B42318]/20 bg-[#FEF3F2] px-3 py-2.5 text-[13px] font-medium text-[#B42318]"
                  >
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    <span>{otpError}</span>
                  </div>
                )}
              </div>

              {isVerifying && (
                <div className="absolute inset-0 bg-[#F8F7F4]/85 backdrop-blur-[2px] flex items-center justify-center rounded-2xl">
                  <div className="flex flex-col items-center gap-3">
                    <Loader2 className="h-7 w-7 animate-spin text-[#0F291E]" />
                    <p className="text-[14px] font-medium text-[#0F291E]">
                      Verifying code...
                    </p>
                  </div>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default SignUpComponent;
