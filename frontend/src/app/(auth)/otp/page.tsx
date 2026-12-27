"use client";

import React, { useState, useRef, useEffect } from "react";
import { BrandLogo } from "@/app/components/shared/BrandLogo";
import { AuthButton } from "@/app/components/auth/AuthButton";

interface OtpVerificationFormProps {
  email: string;
  onVerify: (otp: string) => void;
  onResend: () => void;
}

const OtpVerificationForm: React.FC<OtpVerificationFormProps> = ({
  email,
  onVerify,
  onResend,
}) => {
  const [otp, setOtp] = useState<string[]>(new Array(6).fill(""));
  const [timer, setTimer] = useState(60);
  const [canResend, setCanResend] = useState(false);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    inputRefs.current[0]?.focus();
  }, []);

  useEffect(() => {
    if (timer > 0) {
      const countdown = setTimeout(() => setTimer((prev) => prev - 1), 1000);
      return () => clearTimeout(countdown);
    } else {
      setCanResend(true);
    }
  }, [timer]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    index: number
  ) => {
    const { value } = e.target;
    if (/[^0-9]/.test(value)) return;

    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }

    // Auto-submit when all 6 digits are entered
    if (value && index === 5 && newOtp.every((digit) => digit !== "")) {
      onVerify(newOtp.join(""));
    }
  };

  const handleKeyDown = (
    e: React.KeyboardEvent<HTMLInputElement>,
    index: number
  ) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData("text");
    const pastedNumbers = pastedData.replace(/\D/g, "").slice(0, 6).split("");

    if (pastedNumbers.length > 0) {
      const newOtp = [...otp];
      pastedNumbers.forEach((num, index) => {
        newOtp[index] = num;
      });
      setOtp(newOtp);

      const nextFocusIndex = Math.min(pastedNumbers.length, 5);
      inputRefs.current[nextFocusIndex]?.focus();

      if (pastedNumbers.length === 6) {
        onVerify(pastedNumbers.join(""));
      }
    }
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const otpCode = otp.join("");
    if (otpCode.length === 6) {
      onVerify(otpCode);
    }
  };

  const handleResendClick = () => {
    if (canResend) {
      onResend();
      setTimer(60);
      setCanResend(false);
      setOtp(new Array(6).fill(""));
      inputRefs.current[0]?.focus();
    }
  };

  const isComplete = otp.every((d) => d !== "");

  return (
    <div className="w-full p-2 sm:p-4">
      <form onSubmit={handleSubmit} className="flex flex-col items-center">
        <div className="mb-6">
          <BrandLogo variant="dark" size="md" showWordmark={false} framed />
        </div>

        <h1 className="font-heading text-[26px] font-semibold tracking-[-0.025em] text-[#0F291E] text-center">
          Verify your email
        </h1>
        <p className="mt-2 text-center text-[14px] leading-relaxed text-[#66736B]">
          Enter the 6-digit code sent to <br />
          <span className="font-medium text-[#18221D]">{email}</span>
        </p>

        <div className="my-7 flex justify-center gap-2 sm:gap-2.5 w-full">
          {otp.map((digit, index) => (
            <input
              key={index}
              ref={(el) => {
                inputRefs.current[index] = el;
              }}
              type="text"
              inputMode="numeric"
              autoComplete={index === 0 ? "one-time-code" : "off"}
              maxLength={1}
              value={digit}
              aria-label={`Digit ${index + 1}`}
              onChange={(e) => handleChange(e, index)}
              onKeyDown={(e) => handleKeyDown(e, index)}
              onPaste={handlePaste}
              className="h-[54px] w-[44px] sm:h-[58px] sm:w-[48px] rounded-[11px] border border-[#E3E7E2] bg-white text-center font-heading text-[22px] font-semibold text-[#0F291E] transition-all duration-150 hover:border-[#C5CEC7] focus:border-[#2D6A4F] focus:outline-none focus:ring-[3px] focus:ring-[#2D6A4F]/15"
              required
            />
          ))}
        </div>

        <AuthButton type="submit" disabled={!isComplete}>
          Verify email
        </AuthButton>

        <div className="mt-5 text-center text-[13.5px] text-[#66736B]">
          <p>
            Didn&apos;t receive the code?{" "}
            <button
              type="button"
              onClick={handleResendClick}
              disabled={!canResend}
              className={
                canResend
                  ? "font-semibold text-[#0F291E] hover:text-[#2D6A4F] underline underline-offset-4 transition-colors focus:outline-none"
                  : "cursor-not-allowed text-[#8E9A92]"
              }
            >
              Resend code
            </button>
            {!canResend && (
              <span className="ml-1 text-[#66736B]">in {timer}s</span>
            )}
          </p>
        </div>
      </form>
    </div>
  );
};

export default OtpVerificationForm;
